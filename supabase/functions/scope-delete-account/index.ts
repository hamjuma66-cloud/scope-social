import { createClient } from "npm:@supabase/supabase-js@2";
const corsHeaders={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
function json(data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:{...corsHeaders,"Content-Type":"application/json"}})}
function readKeyMap(name:string):Record<string,string>{try{return JSON.parse(Deno.env.get(name)||"{}")}catch{return {}}}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return json({error:"Method not allowed."},405);
 try{
  const authorization=req.headers.get("Authorization")||"",token=authorization.replace(/^Bearer\s+/i,"");
  if(!token)return json({error:"Sign in to request account deletion."},401);
  const url=Deno.env.get("SUPABASE_URL")||"",anonKey=Deno.env.get("SUPABASE_ANON_KEY")||Deno.env.get("SUPABASE_PUBLISHABLE_KEY")||readKeyMap("SUPABASE_PUBLISHABLE_KEYS").default||"",serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||readKeyMap("SUPABASE_SECRET_KEYS").default||"";
  if(!url||!anonKey||!serviceKey)return json({error:"Account deletion service is not configured."},503);
  const userClient=createClient(url,anonKey,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:userData,error:authError}=await userClient.auth.getUser(token),user=userData?.user;
  if(authError||!user)return json({error:"Your session is invalid or expired."},401);
  const body=await req.json().catch(()=>({})) as {confirmation?:string};
  if(body.confirmation!=="DELETE")return json({error:"Explicit DELETE confirmation is required."},400);
  const {data:ownerCheck,error:ownerCheckError}=await userClient.rpc("scope_is_owner");
  if(ownerCheckError)return json({error:"Owner permissions could not be verified. Deletion was stopped safely."},503);
  if(ownerCheck===true)return json({error:"Transfer Owner Centre ownership before deleting this administrator account."},409);
  const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const files:string[]=[];
  async function collect(prefix:string,depth=0):Promise<void>{
   if(depth>8)throw new Error("Storage folder depth exceeded.");
   let offset=0;
   while(true){
    const {data,error}=await admin.storage.from("scope-media").list(prefix,{limit:1000,offset});
    if(error)throw error;
    const entries=data||[];
    for(const item of entries){
     const path=prefix?prefix+"/"+item.name:item.name;
     if(!item.id&&!item.metadata)await collect(path,depth+1);else files.push(path);
    }
    if(entries.length<1000)break;
    offset+=1000;
   }
  }
  await collect(user.id);
  for(let i=0;i<files.length;i+=100){
   const {error}=await admin.storage.from("scope-media").remove(files.slice(i,i+100));
   if(error)throw new Error("User media could not be fully removed: "+error.message);
  }
  const {data:deleted,error:deleteError}=await admin.rpc("scope_delete_user_account",{p_user_id:user.id});
  if(deleteError)return json({error:deleteError.message||"Account deletion failed. Your account was not deleted."},deleteError.message?.includes("Transfer Owner Centre")?409:500);
  return json({deleted:true,message:"Your SCOPE account and associated account data have been deleted."});
 }catch(error){console.error("SCOPE account deletion error:",error instanceof Error?error.message:String(error));return json({error:error instanceof Error?error.message:"Account deletion could not be completed."},500)}
});
