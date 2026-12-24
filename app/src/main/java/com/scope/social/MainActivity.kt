package com.scope.social

import android.os.Bundle
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaPlayer
import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.VideoView
import com.google.zxing.BarcodeFormat
import com.google.firebase.FirebaseApp
import kotlinx.serialization.json.JsonObject
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel
import com.google.zxing.qrcode.QRCodeWriter
import android.widget.MediaController
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.result.PickVisualMediaRequest
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.layout.ContentScale
import coil.compose.AsyncImage
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.Button
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.auth.status.SessionStatus
import kotlinx.coroutines.launch
import kotlinx.coroutines.delay
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

private data class ScopeDestination(
    val label: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
    val description: String
)

private val destinations = listOf(
    ScopeDestination("Home", Icons.Filled.Home, "Your interests, updates and community feed."),
    ScopeDestination("Discover", Icons.Filled.Explore, "Explore people, opportunities, research, art and ideas."),
    ScopeDestination("Communities", Icons.Filled.Groups, "Find communities and conversations."),
    ScopeDestination("Messages", Icons.Filled.Mail, "Your private conversations."),
    ScopeDestination("Profile", Icons.Filled.Person, "Your SCOPE identity and account."),
    ScopeDestination("Alerts", Icons.Filled.Notifications, "Your SCOPE notifications and activity."),
    ScopeDestination("More", Icons.Filled.MoreHoriz, "Creator tools, Live, SCOPE RACE and platform centres.")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        createScopeNotificationChannel(this)
        setContent {
            ScopeApp(openAlerts = intent?.getBooleanExtra("scope_notification", false) == true, notificationRecipient = intent?.getStringExtra("scope_recipient_id"))
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (intent.getBooleanExtra("scope_notification", false)) {
            setContent { ScopeApp(openAlerts = true, notificationRecipient = intent.getStringExtra("scope_recipient_id")) }
        }
    }
}

private const val SCOPE_NOTIFICATION_CHANNEL_ID = "scope_updates"

private fun createScopeNotificationChannel(context: Context) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val channel = NotificationChannel(
            SCOPE_NOTIFICATION_CHANNEL_ID,
            "SCOPE updates",
            NotificationManager.IMPORTANCE_DEFAULT
        ).apply {
            description = "Messages, community activity, opportunities and account updates from SCOPE."
            enableVibration(true)
        }
        context.getSystemService(NotificationManager::class.java)
            ?.createNotificationChannel(channel)
    }
}

@Composable
private fun ScopeApp(openAlerts: Boolean = false, notificationRecipient: String? = null) {
    var checkingSession by remember { mutableStateOf(true) }
    var signedIn by remember { mutableStateOf(false) }
    val appContext = LocalContext.current

    LaunchedEffect(signedIn) {
        if (signedIn) ScopePushRegistration.register(appContext)
    }

    LaunchedEffect(Unit) {
        ScopeBackend.client.auth.sessionStatus.collect { status ->
            when (status) {
                is SessionStatus.Initializing -> checkingSession = true
                is SessionStatus.Authenticated -> {
                    signedIn = true
                    checkingSession = false
                }
                else -> {
                    signedIn = false
                    checkingSession = false
                }
            }
        }
    }

    MaterialTheme {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            when {
                checkingSession -> Column(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    CircularProgressIndicator()
                    Text("Preparing SCOPE…", modifier = Modifier.padding(top = 12.dp))
                }
                signedIn -> ScopeHome(onSignOut = { signedIn = false }, initialTab = if (notificationRecipient != null) 3 else if (openAlerts) 5 else 0, initialRecipient = notificationRecipient)
                else -> ScopeAuthScreen(onAuthenticated = { signedIn = true })
            }
        }
    }
}

@Composable
private fun ScopeAuthScreen(onAuthenticated: () -> Unit) {
    var registering by rememberSaveable { mutableStateOf(false) }
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var displayName by rememberSaveable { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier.fillMaxSize().padding(horizontal = 26.dp, vertical = 30.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            "SCOPE",
            color = MaterialTheme.colorScheme.primary,
            fontSize = 38.sp,
            fontWeight = FontWeight.Black,
            letterSpacing = 7.sp
        )
        Text("Discover Beyond the Ordinary", style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(30.dp))
        Text(
            if (registering) "Create your individual account" else "Welcome back",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold
        )
        Text(
            "One SCOPE identity. Organizations are managed from inside your individual account.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 8.dp, bottom = 20.dp)
        )
        if (registering) {
            OutlinedTextField(
                value = displayName,
                onValueChange = { displayName = it },
                label = { Text("Display name") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(10.dp))
        }
        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email address") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(10.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            singleLine = true,
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )
        message?.let {
            Text(
                it,
                color = MaterialTheme.colorScheme.secondary,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(top = 12.dp)
            )
        }
        Spacer(Modifier.height(18.dp))
        Button(
            enabled = !busy && email.isNotBlank() && password.length >= 6 &&
                (!registering || displayName.isNotBlank()),
            onClick = {
                scope.launch {
                    busy = true
                    message = null
                    try {
                        if (registering) {
                            ScopeBackend.client.auth.signUpWith(Email) {
                                this.email = email.trim()
                                this.password = password
                                data = buildJsonObject { put("display_name", displayName.trim()) }
                            }
                            message = "Account request submitted. Check your email if confirmation is required, then sign in."
                            registering = false
                        } else {
                            ScopeBackend.client.auth.signInWith(Email) {
                                this.email = email.trim()
                                this.password = password
                            }
                            onAuthenticated()
                        }
                    } catch (error: Exception) {
                        message = error.message ?: "Something went wrong. Please try again."
                    } finally {
                        busy = false
                    }
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            if (busy) CircularProgressIndicator(
                modifier = Modifier.width(20.dp).height(20.dp),
                strokeWidth = 2.dp
            ) else Text(if (registering) "Create account" else "Sign in")
        }
        TextButton(onClick = {
            registering = !registering
            message = null
        }) {
            Text(if (registering) "Already have an account? Sign in" else "New to SCOPE? Create an account")
        }
        Text(
            "By continuing, you agree to use SCOPE respectfully and follow its community standards.",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun ScopeHome(onSignOut: () -> Unit, initialTab: Int = 0, initialRecipient: String? = null) {
    var selectedTab by rememberSaveable { mutableIntStateOf(initialTab) }
    var moreSection by rememberSaveable { mutableStateOf<String?>(null) }
    var creatorMode by remember { mutableStateOf<ScopeCreatorMode?>(null) }
    var notificationPreferences by remember { mutableStateOf<ScopeNotificationPreferences?>(null) }
    var userSettings by remember { mutableStateOf<ScopeUserSettings?>(null) }
    var creatorEligibility by remember { mutableStateOf<ScopeCreatorEligibility?>(null) }
    var creatorDrafts by remember { mutableStateOf<List<ScopeCreatorDraft>>(emptyList()) }
    var aiConversations by remember { mutableStateOf<List<ScopeAiConversation>>(emptyList()) }
    var selectedAiConversationId by rememberSaveable { mutableStateOf<String?>(null) }
    var aiMessages by remember { mutableStateOf<List<ScopeAiMessage>>(emptyList()) }
    var aiDraft by rememberSaveable { mutableStateOf("") }
    var aiThinking by remember { mutableStateOf(false) }
    var aiImageGenerating by remember { mutableStateOf(false) }
    var aiVideoGenerating by remember { mutableStateOf(false) }
    var aiGeneratedBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var raceLeaderboard by remember { mutableStateOf<List<ScopeRaceEntry>>(emptyList()) }
    var myReferrals by remember { mutableStateOf<List<ScopeReferral>>(emptyList()) }
    var organizationProfile by remember { mutableStateOf<ScopeOrganizationProfile?>(null) }
    var organizationName by rememberSaveable { mutableStateOf("") }
    var organizationWebsite by rememberSaveable { mutableStateOf("") }
    var organizationCountry by rememberSaveable { mutableStateOf("") }
    var organizationEmail by rememberSaveable { mutableStateOf("") }
    var organizationDescription by rememberSaveable { mutableStateOf("") }
    var organizationCategory by rememberSaveable { mutableStateOf("Other") }
    var organizationPhone by rememberSaveable { mutableStateOf("") }
    var organizationWorkspaceSection by rememberSaveable { mutableStateOf("Overview") }
    var organizationDepartments by remember { mutableStateOf<List<ScopeOrganizationDepartment>>(emptyList()) }
    var organizationProjects by remember { mutableStateOf<List<ScopeOrganizationProject>>(emptyList()) }
    var organizationEvents by remember { mutableStateOf<List<ScopeOrganizationEvent>>(emptyList()) }
    var organizationStaff by remember { mutableStateOf<List<ScopeOrganizationStaff>>(emptyList()) }
    var organizationGenericRows by remember { mutableStateOf<List<JsonObject>>(emptyList()) }
    var organizationGenericLoading by remember { mutableStateOf(false) }
    var organizationGenericPrimaryField by rememberSaveable { mutableStateOf("id") }
    var organizationQrType by rememberSaveable { mutableStateOf("Organization") }
    var organizationQrTarget by rememberSaveable { mutableStateOf("") }
    var organizationQrBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var profileQrBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var organizationQrCodes by remember { mutableStateOf<List<ScopeOrganizationQrCode>>(emptyList()) }
    var newDepartmentName by rememberSaveable { mutableStateOf("") }
    var newDepartmentDescription by rememberSaveable { mutableStateOf("") }
    var newProjectName by rememberSaveable { mutableStateOf("") }
    var newProjectDescription by rememberSaveable { mutableStateOf("") }
    var newProjectType by rememberSaveable { mutableStateOf("Community") }
    var newEventTitle by rememberSaveable { mutableStateOf("") }
    var newEventDescription by rememberSaveable { mutableStateOf("") }
    var newEventStart by rememberSaveable { mutableStateOf("") }
    var newEventLocation by rememberSaveable { mutableStateOf("") }
    var creatorDraftTitle by rememberSaveable { mutableStateOf("") }
    var creatorDraftContent by rememberSaveable { mutableStateOf("") }
    var liveMode by rememberSaveable { mutableStateOf("Video") }
    var liveCountry by rememberSaveable { mutableStateOf("KE") }
    var opponentCountry by rememberSaveable { mutableStateOf("ANY") }
    var liveQueue by remember { mutableStateOf<ScopeLiveDuelQueue?>(null) }
    var liveDuel by remember { mutableStateOf<ScopeLiveDuel?>(null) }
    var posts by remember { mutableStateOf<List<ScopePost>>(emptyList()) }
    var reels by remember { mutableStateOf<List<ScopePost>>(emptyList()) }
    var communities by remember { mutableStateOf<List<ScopeCommunity>>(emptyList()) }
    var selectedCommunityId by rememberSaveable { mutableStateOf<String?>(null) }
    var communityMessages by remember { mutableStateOf<List<ScopeCommunityMessage>>(emptyList()) }
    var communityMessageDraft by rememberSaveable { mutableStateOf("") }
    var marketProducts by remember { mutableStateOf<List<ScopeMarketProduct>>(emptyList()) }
    var myMarketProducts by remember { mutableStateOf<List<ScopeMarketProduct>>(emptyList()) }
    var marketMode by rememberSaveable { mutableStateOf("Explore") }
    var marketSearch by rememberSaveable { mutableStateOf("") }
    var marketCategoryFilter by rememberSaveable { mutableStateOf("") }
    var marketLocationFilter by rememberSaveable { mutableStateOf("") }
    var marketConditionFilter by rememberSaveable { mutableStateOf("") }
    var marketMaxPrice by rememberSaveable { mutableStateOf("") }
    var savedMarketProductIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var marketPurchases by remember { mutableStateOf<List<ScopeMarketPurchase>>(emptyList()) }
    var marketProductName by rememberSaveable { mutableStateOf("") }
    var marketProductDescription by rememberSaveable { mutableStateOf("") }
    var marketProductCategory by rememberSaveable { mutableStateOf("General") }
    var marketProductPrice by rememberSaveable { mutableStateOf("") }
    var marketProductCurrency by rememberSaveable { mutableStateOf("KES") }
    var marketProductCondition by rememberSaveable { mutableStateOf("new") }
    var marketProductLocation by rememberSaveable { mutableStateOf("") }
    var marketContactMethod by rememberSaveable { mutableStateOf("in_app") }
    var marketContactDetails by rememberSaveable { mutableStateOf("") }
    var musicSearchQuery by rememberSaveable { mutableStateOf("") }
    var musicSearchResults by remember { mutableStateOf<List<ScopeMusicSearchResult>>(emptyList()) }
    var savedMusicTracks by remember { mutableStateOf<List<ScopeMusicTrack>>(emptyList()) }
    var musicLoading by remember { mutableStateOf(false) }
    var selectedMusicTrackId by rememberSaveable { mutableStateOf<String?>(null) }
    var selectedMusicTrackTitle by rememberSaveable { mutableStateOf<String?>(null) }
    var previewPlayer by remember { mutableStateOf<MediaPlayer?>(null) }
    var previewTrackKey by remember { mutableStateOf<String?>(null) }
    DisposableEffect(previewPlayer) { onDispose { previewPlayer?.release() } }
    var opportunities by remember { mutableStateOf<List<ScopeOpportunity>>(emptyList()) }
    var opportunitiesMode by rememberSaveable { mutableStateOf("Explore") }
    var opportunitySearch by rememberSaveable { mutableStateOf("") }
    var opportunityCategoryFilter by rememberSaveable { mutableStateOf("") }
    var opportunityCountryFilter by rememberSaveable { mutableStateOf("") }
    var opportunityTypeFilter by rememberSaveable { mutableStateOf("") }
    var savedOpportunityIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var newOpportunityTitle by rememberSaveable { mutableStateOf("") }
    var newOpportunityOrganization by rememberSaveable { mutableStateOf("") }
    var newOpportunityDescription by rememberSaveable { mutableStateOf("") }
    var newOpportunityCategory by rememberSaveable { mutableStateOf("Jobs") }
    var newOpportunityType by rememberSaveable { mutableStateOf("Paid") }
    var newOpportunityCountry by rememberSaveable { mutableStateOf("Kenya") }
    var newOpportunityRegion by rememberSaveable { mutableStateOf("") }
    var newOpportunityCity by rememberSaveable { mutableStateOf("") }
    var newOpportunityUrl by rememberSaveable { mutableStateOf("") }
    var notifications by remember { mutableStateOf<List<ScopeActivityNotification>>(emptyList()) }
    val unreadNotificationCount = notifications.count { !it.isRead }
    var unreadMessageCount by remember { mutableIntStateOf(0) }
    var members by remember { mutableStateOf<List<ScopeMember>>(emptyList()) }
    var followingIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var directMessages by remember { mutableStateOf<List<ScopeDirectMessage>>(emptyList()) }
    var callHistory by remember { mutableStateOf<List<ScopeCallLog>>(emptyList()) }
    var currentUserId by remember { mutableStateOf<String?>(null) }
    var replyingToMessage by remember { mutableStateOf<ScopeDirectMessage?>(null) }
    var conversationMuted by remember { mutableStateOf(false) }
    var messageToDelete by remember { mutableStateOf<ScopeDirectMessage?>(null) }
    var showLogoutConfirm by rememberSaveable { mutableStateOf(false) }
    var activeReactionTarget by remember { mutableStateOf<String?>(null) }
    val feedListState = rememberLazyListState()
    LaunchedEffect(feedListState.firstVisibleItemIndex, feedListState.firstVisibleItemScrollOffset) {
        if (activeReactionTarget != null) activeReactionTarget = null
    }
    var reportingPostId by remember { mutableStateOf<String?>(null) }
    var reportReason by rememberSaveable { mutableStateOf("spam") }
    var reportDetails by rememberSaveable { mutableStateOf("") }
    var selectedRecipientId by rememberSaveable { mutableStateOf<String?>(initialRecipient) }
    var messageDraft by rememberSaveable { mutableStateOf("") }
    var memberSearch by rememberSaveable { mutableStateOf("") }
    var profileName by rememberSaveable { mutableStateOf("") }
    var profileUsername by rememberSaveable { mutableStateOf("") }
    var profileBio by rememberSaveable { mutableStateOf("") }
    var profileLocation by rememberSaveable { mutableStateOf("") }
    var draft by rememberSaveable { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var publishing by remember { mutableStateOf(false) }
    var uploadingMedia by remember { mutableStateOf(false) }
    var uploadedPostImageUrl by rememberSaveable { mutableStateOf<String?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val chatPreferences = remember(context) { context.getSharedPreferences("scope_chat_appearance", Context.MODE_PRIVATE) }
    var sentBubbleTheme by rememberSaveable { mutableStateOf(chatPreferences.getString("sent_bubble", "blue") ?: "blue") }
    var receivedBubbleTheme by rememberSaveable { mutableStateOf(chatPreferences.getString("received_bubble", "grey") ?: "grey") }
    fun bubbleColor(theme: String): Color = when (theme) {
        "blue" -> Color(0xFF1769D2)
        "grey" -> Color(0xFFE7E9ED)
        "green" -> Color(0xFF237A57)
        "purple" -> Color(0xFF6542A6)
        else -> Color(0xFFE7E9ED)
    }
    fun playMusicPreview(url: String?, key: String) {
        if (url.isNullOrBlank()) { errorMessage = "This track has no preview available."; return }
        runCatching {
            previewPlayer?.release()
            val player = MediaPlayer()
            player.setDataSource(url)
            player.setOnPreparedListener { it.start() }
            player.setOnCompletionListener { previewTrackKey = null }
            player.setOnErrorListener { _, _, _ -> errorMessage = "The music preview could not be played."; previewTrackKey = null; true }
            previewPlayer = player
            previewTrackKey = key
            player.prepareAsync()
        }.onFailure { errorMessage = it.message }
    }

    fun stopMusicPreview() {
        runCatching { previewPlayer?.stop(); previewPlayer?.release() }
        previewPlayer = null
        previewTrackKey = null
    }
    fun makeQrBitmap(payload: String): Bitmap {
        val matrix = QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, 640, 640,
            mapOf(EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.H, EncodeHintType.MARGIN to 2))
        val bitmap = Bitmap.createBitmap(640, 640, Bitmap.Config.ARGB_8888)
        for (x in 0 until 640) for (y in 0 until 640) {
            bitmap.setPixel(x, y, if (matrix[x, y]) android.graphics.Color.BLACK else android.graphics.Color.WHITE)
        }
        return bitmap
    }
    fun bubbleTextColor(theme: String): Color =
        if (theme == "blue" || theme == "green" || theme == "purple") Color.White else Color(0xFF20242A)
    var notificationGranted by remember {
        mutableStateOf(
            Build.VERSION.SDK_INT < 33 ||
                context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) ==
                PackageManager.PERMISSION_GRANTED
        )
    }
    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted -> notificationGranted = granted }

    val imagePickerLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            scope.launch {
                uploadingMedia = true
                runCatching { uploadedPostImageUrl = ScopeRepository.uploadPostImage(context, uri) }
                    .onFailure { errorMessage = it.message }
                uploadingMedia = false
            }
        }
    }

    LaunchedEffect(feedListState.firstVisibleItemIndex, feedListState.firstVisibleItemScrollOffset) {
        activeReactionTarget = null
    }

    val organizationGenericConfig: Triple<String, List<String>, String>? = when (organizationWorkspaceSection) {
        "Campaigns" -> Triple("scope_organization_campaigns", listOf("id","title","description","campaign_type","target_amount","currency","amount_raised","status"), "title")
        "Notices" -> Triple("scope_organization_notices", listOf("id","title","message","notice_type","audience","publish_status","publish_at"), "title")
        "Compliance" -> Triple("scope_organization_compliance_records", listOf("id","document_title","document_type","issuing_authority","reference_number","expiry_date","record_status"), "document_title")
        "Certificates" -> Triple("scope_organization_certificates", listOf("id","certificate_title","recipient_name","certificate_number","issued_at","expires_at","certificate_status"), "certificate_title")
        "Resources" -> Triple("scope_organization_resources", listOf("id","resource_name","description","resource_type","external_url","folder_name","visibility","is_pinned"), "resource_name")
        "Surveys" -> Triple("scope_organization_surveys", listOf("id","title","description","survey_type","audience","is_anonymous","status","opens_at","closes_at"), "title")
        "Analytics" -> Triple("scope_organization_analytics", listOf("id","metric_date","profile_views","post_views","post_reactions","comments_count","new_members","applications_received","opportunity_views","link_clicks"), "metric_date")
        "Invitations" -> Triple("scope_organization_invitations", listOf("id","invited_email","role","status","expires_at","created_at"), "invited_email")
        "Join Requests" -> Triple("scope_organization_join_requests", listOf("id","user_id","request_message","status","created_at"), "request_message")
        "Enquiries" -> Triple("scope_organization_enquiries", listOf("id","subject","message","enquiry_type","status","created_at","response_message"), "subject")
        "Messages" -> Triple("scope_organization_messages", listOf("id","sender_id","message_type","message_text","media_url","created_at"), "message_text")
        "Activity Log" -> Triple("scope_organization_activity_log", listOf("id","actor_id","activity_type","description","target_type","created_at"), "activity_type")
        "Followers" -> Triple("scope_organization_followers", listOf("id","user_id","followed_at"), "user_id")
        "External Links" -> Triple("scope_organization_external_links", listOf("id","platform","link_title","link_url","description","is_public","display_order"), "link_title")
        "Staff Assignments" -> Triple("scope_organization_staff_assignments", listOf("id","user_id","job_title","employment_type","start_date","end_date","is_active"), "job_title")
        "Staff Roles" -> Triple("scope_organization_staff_roles", listOf("id","role_name","description","permissions"), "role_name")
        "Event Attendance" -> Triple("scope_organization_event_attendance", listOf("id","event_id","user_id","attendance_status","checked_in_at","attendance_notes"), "attendance_status")
        "Event Waitlist" -> Triple("scope_organization_event_waitlist", listOf("id","event_id","user_id","queue_position","waitlist_status","created_at"), "waitlist_status")
        "Verification" -> Triple("scope_organization_verification", listOf("id","organization_name","registration_number","official_website","official_email","contact_person","verification_status","reviewer_notes","created_at"), "verification_status")
        "Exports" -> Triple("scope_organization_exports", listOf("id","export_type","export_format","export_status","file_path","file_size_bytes","requested_at","completed_at","expires_at"), "export_type")
        "Recruitment Stages" -> Triple("scope_organization_recruitment_stages", listOf("id","opportunity_id","stage_name","stage_order","description","created_at"), "stage_name")
        "Interviews" -> Triple("scope_organization_interviews", listOf("id","application_id","interview_title","interview_type","meeting_link","venue","scheduled_at","duration_minutes","status"), "interview_title")
        "Collaborators" -> Triple("scope_organization_collaborators", listOf("id","partnership_id","user_id","collaboration_role","joined_at"), "collaboration_role")
        "Ownership" -> Triple("scope_organization_ownership_transfers", listOf("id","current_owner_id","proposed_owner_id","transfer_reason","transfer_status","created_at"), "transfer_status")
        "Recovery" -> Triple("scope_organization_recovery_requests", listOf("id","current_owner_id","claimant_user_id","request_type","reason","request_status","review_notes","created_at"), "request_status")
        else -> null
    }
    LaunchedEffect(organizationWorkspaceSection, organizationProfile?.id) {
        val profileId = organizationProfile?.id
        val config = organizationGenericConfig
        if (profileId != null && (config != null || organizationWorkspaceSection == "Applications" || organizationWorkspaceSection == "Partnerships")) {
            organizationGenericLoading = true
            runCatching {
                when (organizationWorkspaceSection) {
                    "Applications" -> { organizationGenericPrimaryField = "applicant_id"; ScopeRepository.loadOrganizationApplications(profileId) }
                    "Partnerships" -> { organizationGenericPrimaryField = "partnership_title"; ScopeRepository.loadOrganizationPartnerships(profileId) }
                    else -> { organizationGenericPrimaryField = config!!.third; ScopeRepository.loadOrganizationModuleRecords(profileId, config!!.first, config!!.second) }
                }
            }.onSuccess { organizationGenericRows = it }
                .onFailure { errorMessage = it.message ?: "Unable to load this organization module."; organizationGenericRows = emptyList() }
            organizationGenericLoading = false
        } else { organizationGenericRows = emptyList() }
    }
    LaunchedEffect(selectedTab, moreSection, selectedCommunityId, selectedRecipientId) {
        loading = true
        errorMessage = null
        try {
            when (selectedTab) {
                0 -> {
                    posts = ScopeRepository.loadFeed()
                    members = ScopeRepository.loadMembers()
                    followingIds = ScopeRepository.loadFollowingIds()
                    unreadMessageCount = ScopeRepository.loadUnreadReceivedMessageCount()
                }
                1 -> {
                    currentUserId = ScopeRepository.currentUserId()
                    opportunities = ScopeRepository.loadOpportunities()
                    savedOpportunityIds = ScopeRepository.loadSavedOpportunityIds()
                    members = ScopeRepository.loadMembers()
                }
                2 -> {
                    currentUserId = ScopeRepository.currentUserId()
                    if (selectedCommunityId == null) communities = ScopeRepository.loadCommunities() else {
                        communityMessages = ScopeRepository.loadCommunityMessages(selectedCommunityId!!)
                        members = ScopeRepository.loadMembers()
                    }
                }
                3 -> {
                    currentUserId = ScopeRepository.currentUserId()
                    ScopeRepository.markAllReceivedMessagesDelivered()
                    directMessages = ScopeRepository.loadDirectMessages()
                    selectedRecipientId?.let { recipient ->
                        conversationMuted = ScopeRepository.isConversationMuted(recipient)
                        ScopeRepository.markConversationDelivered(recipient)
                        ScopeRepository.markConversationRead(recipient)
                        directMessages = ScopeRepository.loadDirectMessages()
                        callHistory = ScopeRepository.loadCallHistory(recipient)
                    }
                    unreadMessageCount = ScopeRepository.loadUnreadReceivedMessageCount()
                }
                4 -> ScopeRepository.loadOwnProfile()?.let { profile ->
                    profileName = profile.displayName
                    profileUsername = profile.username.orEmpty()
                    profileBio = profile.bio.orEmpty()
                    profileLocation = profile.location.orEmpty()
                }
                5 -> notifications = ScopeRepository.loadNotifications()
                6 -> if (moreSection == "SCOPE AI") {
                    aiConversations = ScopeRepository.loadAiConversations()
                    if (selectedAiConversationId == null) selectedAiConversationId = aiConversations.firstOrNull()?.id
                } else if (moreSection == "Reels") {
                    reels = ScopeRepository.loadFeed().filter { !it.videoUrl.isNullOrBlank() || it.postType.equals("reel", ignoreCase = true) }
                } else if (moreSection == "Creator Studio") {
                    creatorMode = ScopeRepository.loadCreatorMode()
                    creatorEligibility = ScopeRepository.loadCreatorEligibility()
                    creatorDrafts = ScopeRepository.loadCreatorDrafts()
                } else if (moreSection == "Music") {
                    savedMusicTracks = ScopeRepository.loadSavedMusicTracks()
                } else if (moreSection == "Market") {
                    marketProducts = ScopeRepository.loadMarketProducts()
                    myMarketProducts = ScopeRepository.loadMyMarketProducts()
                    savedMarketProductIds = ScopeRepository.loadSavedMarketProductIds()
                    marketPurchases = ScopeRepository.loadMarketPurchases()
                } else if (moreSection == "Privacy & Feed") {
                    userSettings = ScopeRepository.loadUserSettings()
                } else if (moreSection == "Settings") {
                    notificationPreferences = ScopeRepository.loadNotificationPreferences()
                } else if (moreSection == "Organizations") {
                    organizationProfile = ScopeRepository.loadMyOrganization()
                    organizationProfile?.let { profile ->
                        organizationName = profile.organizationName
                        organizationWebsite = profile.website.orEmpty()
                        organizationCountry = profile.country.orEmpty()
                        organizationEmail = profile.contactEmail.orEmpty()
                        organizationDescription = profile.description.orEmpty()
                        organizationCategory = profile.category.orEmpty().ifBlank { "Other" }
                        organizationPhone = profile.phone.orEmpty()
                        organizationDepartments = ScopeRepository.loadOrganizationDepartments(profile.id)
                        organizationProjects = ScopeRepository.loadOrganizationProjects(profile.id)
                        organizationEvents = ScopeRepository.loadOrganizationEvents(profile.id)
                        organizationStaff = ScopeRepository.loadOrganizationStaff(profile.id)
                        organizationQrCodes = ScopeRepository.loadOrganizationQrCodes(profile.id)
                    }
                } else if (moreSection == "SCOPE RACE") {
                    raceLeaderboard = ScopeRepository.loadRaceLeaderboard()
                    myReferrals = ScopeRepository.loadMyReferrals()
                } else if (moreSection == "SCOPE Live") {
                    liveQueue = ScopeRepository.loadMyLiveDuelQueue()
                    liveQueue?.matchedDuelId?.let { liveDuel = ScopeRepository.loadLiveDuel(it) }
                }
            }
        } catch (error: Exception) {
            errorMessage = error.message ?: "Unable to load this section."
        } finally {
            loading = false
        }
    }

    LaunchedEffect(selectedTab, moreSection, selectedAiConversationId) {
        if (selectedTab == 6 && moreSection == "SCOPE AI" && selectedAiConversationId != null) {
            runCatching { aiMessages = ScopeRepository.loadAiMessages(selectedAiConversationId!!) }
                .onFailure { errorMessage = it.message }
        } else if (selectedTab == 6 && moreSection == "SCOPE AI") {
            aiMessages = emptyList()
        }
    }
    LaunchedEffect(selectedTab, moreSection, liveMode, liveQueue?.status) {
        if (selectedTab == 6 && moreSection == "SCOPE Live" &&
            liveMode == "Live Challenges" && liveQueue?.status == "waiting"
        ) {
            while (true) {
                delay(5000)
                runCatching {
                    liveQueue = ScopeRepository.loadMyLiveDuelQueue()
                    liveQueue?.matchedDuelId?.let { liveDuel = ScopeRepository.loadLiveDuel(it) }
                }.onFailure { errorMessage = it.message }
            }
        }
    }

    Scaffold(
        bottomBar = {
            NavigationBar {
                destinations.forEachIndexed { index, destination ->
                    NavigationBarItem(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        icon = { Icon(destination.icon, contentDescription = destination.label) },
                        label = { Text(when { index == 3 && unreadMessageCount > 0 -> "Messages $unreadMessageCount"; index == 5 && unreadNotificationCount > 0 -> "Alerts $unreadNotificationCount"; else -> destination.label }) }
                    )
                }
            }
        }
    ) { padding ->
        LazyColumn(
            state = feedListState,
            modifier = Modifier.fillMaxSize().padding(padding).padding(horizontal = 18.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 22.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("SCOPE", fontSize = 27.sp, fontWeight = FontWeight.Black, letterSpacing = 4.sp)
                        Text("Discover. Connect. Create. Grow.", style = MaterialTheme.typography.labelMedium)
                    }

                }
            }
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(7.dp)
                ) {
                    listOf("Reels", "Live", "Opportunities").forEach { shortcut ->
                        TextButton(onClick = {
                            when (shortcut) {
                                "Reels" -> { selectedTab = 6; moreSection = "Reels" }
                                "Live" -> { selectedTab = 6; moreSection = "SCOPE Live" }
                                else -> { selectedTab = 1; moreSection = null }
                            }
                        }) { Text(shortcut) }
                    }
                }
            }
            if (!notificationGranted && Build.VERSION.SDK_INT >= 33) {
                item {
                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            Text("Stay connected", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text(
                                "Allow SCOPE notifications for new messages, replies, community updates and important account alerts—even when the app is closed.",
                                style = MaterialTheme.typography.bodyMedium,
                                modifier = Modifier.padding(top = 5.dp)
                            )
                            Button(
                                onClick = { notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) },
                                modifier = Modifier.padding(top = 10.dp)
                            ) { Text("Enable notifications") }
                        }
                    }
                }
            }
            item {
                Text(destinations[selectedTab].label, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                Text(
                    destinations[selectedTab].description,
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(top = 5.dp, bottom = 18.dp)
                )
            }

            if (selectedTab == 0) {
                item {
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(14.dp)) {
                            Text("Share something with SCOPE", style = MaterialTheme.typography.titleMedium)
                            OutlinedTextField(
                                value = draft,
                                onValueChange = { draft = it },
                                placeholder = { Text("What would you like to share?") },
                                minLines = 3,
                                modifier = Modifier.fillMaxWidth().padding(top = 8.dp)
                            )
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                TextButton(onClick = { imagePickerLauncher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }, enabled = !uploadingMedia) {
                                    Text(if (uploadingMedia) "Uploading photo…" else "Add photo")
                                }
                                uploadedPostImageUrl?.let { imageUrl ->
                                    AsyncImage(model = imageUrl, contentDescription = "Selected post image", modifier = Modifier.width(76.dp).height(76.dp), contentScale = ContentScale.Crop)
                                }
                            }
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                TextButton(onClick = { selectedTab = 6; moreSection = "Music" }) { Text("Add music") }
                                selectedMusicTrackTitle?.let { title ->
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(title.take(26), style = MaterialTheme.typography.labelSmall)
                                        TextButton(onClick = { selectedMusicTrackId = null; selectedMusicTrackTitle = null }) { Text("Remove") }
                                    }
                                }
                            }
                            Button(
                                enabled = (draft.isNotBlank() || uploadedPostImageUrl != null) && !publishing && !uploadingMedia,
                                onClick = {
                                    scope.launch {
                                        publishing = true
                                        errorMessage = null
                                        try {
                                            val newPostId = ScopeRepository.publishPost(draft, uploadedPostImageUrl)
                                            selectedMusicTrackId?.let { ScopeRepository.attachMusicToPost(newPostId, it) }
                                            selectedMusicTrackId = null
                                            selectedMusicTrackTitle = null
                                            draft = ""
                                            uploadedPostImageUrl = null
                                            posts = ScopeRepository.loadFeed()
                                        } catch (error: Exception) {
                                            errorMessage = error.message ?: "Your post could not be published."
                                        } finally {
                                            publishing = false
                                        }
                                    }
                                },
                                modifier = Modifier.align(Alignment.End).padding(top = 8.dp)
                            ) {
                                Text(if (publishing) "Publishing…" else "Publish")
                            }
                        }
                    }
                }
                item { Text("Latest updates", style = MaterialTheme.typography.titleLarge, modifier = Modifier.padding(vertical = 16.dp)) }
                if (!loading && posts.isEmpty()) {
                    item {
                        Text(
                            "Your feed is empty for now. Follow members to see their updates, or share your first post.",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(vertical = 12.dp)
                        )
                    }
                }
                items(posts, key = { it.id }) { post ->
                    var comments by remember(post.id) { mutableStateOf<List<ScopeComment>>(emptyList()) }
                    var commentsVisible by remember(post.id) { mutableStateOf(false) }
                    var commentDraft by remember(post.id) { mutableStateOf("") }
                    var replyTo by remember(post.id) { mutableStateOf<String?>(null) }
                    var postMenuExpanded by remember(post.id) { mutableStateOf(false) }
                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                        Column(Modifier.padding(15.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(members.firstOrNull { it.id == post.userId }?.displayName ?: "SCOPE member", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                                Box {
                                    IconButton(onClick = { postMenuExpanded = true }) { Icon(Icons.Filled.MoreVert, contentDescription = "Post options") }
                                    DropdownMenu(expanded = postMenuExpanded, onDismissRequest = { postMenuExpanded = false }) {
                                        DropdownMenuItem(text = { Text("Save post") }, onClick = {
                                            postMenuExpanded = false
                                            scope.launch { runCatching { ScopeRepository.savePost(post.id) }.onFailure { errorMessage = it.message } }
                                        })
                                        DropdownMenuItem(text = { Text("Report post") }, onClick = {
                                            postMenuExpanded = false
                                            reportingPostId = post.id
                                            reportReason = "spam"
                                            reportDetails = ""
                                        })
                                        DropdownMenuItem(text = { Text("Share post") }, onClick = {
                                            postMenuExpanded = false
                                            runCatching {
                                                val shareIntent = Intent(Intent.ACTION_SEND).apply { type = "text/plain"; putExtra(Intent.EXTRA_TEXT, post.content ?: "") }
                                                context.startActivity(Intent.createChooser(shareIntent, "Share SCOPE post"))
                                            }.onFailure { errorMessage = "Unable to share this post." }
                                        })
                                    }
                                }
                            }
                            if (reportingPostId == post.id) {
                                AlertDialog(
                                    onDismissRequest = { reportingPostId = null },
                                    title = { Text("Report post") },
                                    text = {
                                        Column {
                                            Text("Choose a reason")
                                            listOf("spam", "harassment", "hate", "violence", "sexual_content", "misinformation", "other").forEach { reason ->
                                                TextButton(onClick = { reportReason = reason }) { Text((if (reportReason == reason) "✓ " else "") + reason.replace("_", " ").replaceFirstChar { it.uppercase() }) }
                                            }
                                            OutlinedTextField(value = reportDetails, onValueChange = { reportDetails = it }, label = { Text("Additional details (optional)") }, maxLines = 3)
                                        }
                                    },
                                    confirmButton = {
                                        TextButton(onClick = {
                                            scope.launch {
                                                runCatching {
                                                    ScopeRepository.reportPost(post.id, reportReason, reportDetails)
                                                    reportingPostId = null
                                                    errorMessage = "Report submitted for review."
                                                }.onFailure { errorMessage = it.message }
                                            }
                                        }) { Text("Submit report") }
                                    },
                                    dismissButton = { TextButton(onClick = { reportingPostId = null }) { Text("Cancel") } }
                                )
                            }
                            Text(post.content ?: "Shared a ${post.postType}.", style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(top = 8.dp))
                            post.imageUrl?.let { imageUrl ->
                                AsyncImage(model = imageUrl, contentDescription = "SCOPE post image", modifier = Modifier.fillMaxWidth().height(220.dp).padding(top = 8.dp), contentScale = ContentScale.Crop)
                            }
                            post.category?.let {
                                Text(it.replaceFirstChar { ch -> ch.uppercase() }, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 10.dp))
                            }
                            post.createdAt?.let {
                                Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 5.dp))
                            }
                            Row(modifier = Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                TextButton(onClick = {
                                    scope.launch { runCatching { ScopeRepository.reactToPost(post.id) }.onFailure { errorMessage = it.message } }
                                }) { Text("♡ Like") }
                                TextButton(onClick = {
                                    commentsVisible = !commentsVisible
                                    if (commentsVisible) scope.launch {
                                        runCatching { comments = ScopeRepository.loadComments(post.id) }
                                            .onFailure { errorMessage = it.message }
                                    }
                                }) { Text(if (commentsVisible) "Hide comments" else "Comments") }
                            }
                            if (commentsVisible) {
                                comments.forEach { comment ->
                                    var commentReactions by remember(comment.id) { mutableStateOf<List<ScopeCommentReaction>>(emptyList()) }
                                    LaunchedEffect(comment.id) { runCatching { commentReactions = ScopeRepository.loadCommentReactions(comment.id) } }
                                    val commentReactionPicker = activeReactionTarget == "comment:${comment.id}"
                                    Column(
                                        Modifier.fillMaxWidth()
                                            .padding(start = if (comment.parentId == null) 0.dp else 24.dp, top = 7.dp, bottom = 5.dp)
                                    ) {
                                        Box {
                                            Surface(
                                                shape = RoundedCornerShape(
                                                    topStart = 18.dp, topEnd = 18.dp,
                                                    bottomEnd = if (comment.parentId == null) 18.dp else 5.dp,
                                                    bottomStart = if (comment.parentId == null) 5.dp else 18.dp
                                                ),
                                                color = MaterialTheme.colorScheme.surfaceVariant,
                                                modifier = Modifier.widthIn(max = 330.dp)
                                                    .combinedClickable(
                                                        onClick = { },
                                                        onLongClick = { activeReactionTarget = "comment:${comment.id}" }
                                                    )
                                            ) {
                                                Column(Modifier.padding(horizontal = 13.dp, vertical = 9.dp)) {
                                                    Text(
                                                        members.firstOrNull { it.id == comment.userId }?.displayName ?: "SCOPE member",
                                                        style = MaterialTheme.typography.labelMedium,
                                                        fontWeight = FontWeight.SemiBold,
                                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                                    )
                                                    Text(comment.content, style = MaterialTheme.typography.bodyMedium)
                                                }
                                            }
                                            if (commentReactionPicker) {
                                                Row(
                                                    modifier = Modifier.padding(top = 5.dp),
                                                    horizontalArrangement = Arrangement.spacedBy(9.dp)
                                                ) {
                                                    listOf("👍", "❤️", "😂", "😮", "😢", "🙏").forEach { emoji ->
                                                        TextButton(onClick = {
                                                            activeReactionTarget = null
                                                            scope.launch {
                                                                runCatching {
                                                                    ScopeRepository.toggleCommentReaction(comment.id, emoji)
                                                                    commentReactions = ScopeRepository.loadCommentReactions(comment.id)
                                                                }.onFailure { errorMessage = it.message }
                                                            }
                                                        }) { Text(emoji) }
                                                    }
                                                }
                                            }
                                        }
                                        Row(
                                            modifier = Modifier.offset(y = (-4).dp).padding(start = 9.dp),
                                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            commentReactions.groupBy { it.reaction }.forEach { (reaction, reactionItems) ->
                                                Surface(
                                                    shape = RoundedCornerShape(18.dp),
                                                    color = MaterialTheme.colorScheme.secondaryContainer
                                                ) {
                                                    Text(
                                                        "$reaction ${reactionItems.size}",
                                                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp),
                                                        style = MaterialTheme.typography.labelSmall
                                                    )
                                                }
                                            }
                                            TextButton(onClick = { replyTo = comment.id }) {
                                                Text("Reply", style = MaterialTheme.typography.labelSmall)
                                            }
                                        }
                                    }
                                }
                                if (replyTo != null) {
                                    Text("Replying to a comment", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                    TextButton(onClick = { replyTo = null }) { Text("Cancel reply") }
                                }
                                OutlinedTextField(
                                    value = commentDraft,
                                    onValueChange = { commentDraft = it },
                                    modifier = Modifier.fillMaxWidth(),
                                    label = { Text(if (replyTo == null) "Write a comment" else "Write a reply") },
                                    maxLines = 3
                                )
                                Button(
                                    onClick = {
                                        val text = commentDraft.trim()
                                        if (text.isNotEmpty()) scope.launch {
                                            runCatching {
                                                ScopeRepository.addComment(post.id, text, replyTo)
                                                commentDraft = ""
                                                replyTo = null
                                                comments = ScopeRepository.loadComments(post.id)
                                            }.onFailure { errorMessage = it.message }
                                        }
                                    },
                                    enabled = commentDraft.isNotBlank()
                                ) { Text("Send") }
                            }
                        }
                    }
                }
            } else if (selectedTab == 1) {
                item {
                    Text("Opportunities", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 8.dp)) {
                        listOf("Explore", "Saved", "Post").forEach { mode ->
                            Button(onClick = { opportunitiesMode = mode }, enabled = opportunitiesMode != mode) { Text(mode) }
                        }
                    }
                }
                if (opportunitiesMode == "Post") {
                    item {
                        Text("Post an opportunity", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        OutlinedTextField(value = newOpportunityTitle, onValueChange = { newOpportunityTitle = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Opportunity title") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityOrganization, onValueChange = { newOpportunityOrganization = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Organization / employer") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityCategory, onValueChange = { newOpportunityCategory = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Category (Jobs, Scholarship, Internship…)") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityType, onValueChange = { newOpportunityType = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Opportunity type (Paid, Volunteer, Training…)") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityDescription, onValueChange = { newOpportunityDescription = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Description and requirements") }, minLines = 4, maxLines = 8)
                        OutlinedTextField(value = newOpportunityCountry, onValueChange = { newOpportunityCountry = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Country") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityRegion, onValueChange = { newOpportunityRegion = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Region / county (optional)") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityCity, onValueChange = { newOpportunityCity = it }, modifier = Modifier.fillMaxWidth(), label = { Text("City (optional)") }, singleLine = true)
                        OutlinedTextField(value = newOpportunityUrl, onValueChange = { newOpportunityUrl = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Application URL (optional)") }, singleLine = true)
                        Button(
                            enabled = newOpportunityTitle.isNotBlank() && newOpportunityOrganization.isNotBlank() && newOpportunityDescription.isNotBlank() && newOpportunityCountry.isNotBlank(),
                            onClick = {
                                scope.launch {
                                    runCatching {
                                        ScopeRepository.publishOpportunity(newOpportunityTitle, newOpportunityOrganization, newOpportunityDescription, newOpportunityCategory, newOpportunityType, newOpportunityCountry, newOpportunityRegion, newOpportunityCity, newOpportunityUrl)
                                        opportunities = ScopeRepository.loadOpportunities()
                                        opportunitiesMode = "Explore"
                                        newOpportunityTitle = ""; newOpportunityOrganization = ""; newOpportunityDescription = ""; newOpportunityUrl = ""
                                    }.onFailure { errorMessage = it.message }
                                }
                            },
                            modifier = Modifier.fillMaxWidth().padding(top = 10.dp)
                        ) { Text("Publish opportunity") }
                    }
                } else {
                    item {
                        OutlinedTextField(value = opportunitySearch, onValueChange = { opportunitySearch = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Search roles, employers, skills, scholarships, internships and grants") }, singleLine = true)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(value = opportunityCategoryFilter, onValueChange = { opportunityCategoryFilter = it }, modifier = Modifier.weight(1f), label = { Text("Category") }, singleLine = true)
                            OutlinedTextField(value = opportunityTypeFilter, onValueChange = { opportunityTypeFilter = it }, modifier = Modifier.weight(1f), label = { Text("Paid / remote / type") }, singleLine = true)
                        }
                        OutlinedTextField(value = opportunityCountryFilter, onValueChange = { opportunityCountryFilter = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Country / location") }, singleLine = true)
                        Text(if (opportunitiesMode == "Saved") "Your saved opportunities" else "Explore opportunities", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 8.dp))
                    }
                    val visibleOpportunities = opportunities.filter { opportunity ->
                        (opportunitiesMode != "Saved" || opportunity.id in savedOpportunityIds) &&
                            (opportunitySearch.isBlank() || listOf(opportunity.title, opportunity.organization, opportunity.description, opportunity.category, opportunity.country, opportunity.city.orEmpty(), opportunity.region.orEmpty()).any { value -> value.contains(opportunitySearch, ignoreCase = true) }) &&
                            (opportunityCategoryFilter.isBlank() || opportunity.category.contains(opportunityCategoryFilter, ignoreCase = true)) &&
                            (opportunityCountryFilter.isBlank() || listOf(opportunity.country, opportunity.region.orEmpty(), opportunity.city.orEmpty()).any { it.contains(opportunityCountryFilter, ignoreCase = true) }) &&
                            (opportunityTypeFilter.isBlank() || opportunity.opportunityType.orEmpty().contains(opportunityTypeFilter, ignoreCase = true))
                    }
                    if (!loading && visibleOpportunities.isEmpty()) {
                        item { Text(if (opportunitiesMode == "Saved") "You have not saved any opportunities matching these filters." else "No opportunities match these filters yet.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    }
                    items(visibleOpportunities, key = { it.id }) { opportunity ->
                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                        Column(Modifier.padding(15.dp)) {
                            Text(opportunity.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text(opportunity.organization, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                            Text(opportunity.description, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 8.dp))
                            Text(
                                listOfNotNull(opportunity.category, opportunity.city, opportunity.country).joinToString(" · "),
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(top = 8.dp)
                            )
                            if (opportunity.isVerified) Text("Verified listing", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelSmall)
                            opportunity.deadline?.let { Text("Deadline: $it", style = MaterialTheme.typography.labelSmall) }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                opportunity.applicationUrl?.let { url ->
                                    TextButton(onClick = {
                                        runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
                                            .onFailure { errorMessage = "Unable to open the application link." }
                                    }) { Text("View opportunity / Apply") }
                                }
                                TextButton(onClick = {
                                    scope.launch {
                                        runCatching {
                                            val saved = ScopeRepository.toggleSavedOpportunity(opportunity.id)
                                            savedOpportunityIds = if (saved) savedOpportunityIds + opportunity.id else savedOpportunityIds - opportunity.id
                                        }.onFailure { errorMessage = it.message ?: "Unable to update saved opportunities." }
                                    }
                                }) { Text(if (opportunity.id in savedOpportunityIds) "Saved ✓" else "Save") }
                            }
                        }
                    }
                }
                item {
                    Text("Discover members", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 18.dp, bottom = 8.dp))
                    OutlinedTextField(value = memberSearch, onValueChange = { memberSearch = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Search members") }, singleLine = true)
                }
                items(members.filter { it.id != currentUserId && (it.displayName.contains(memberSearch, ignoreCase = true) || (it.username?.contains(memberSearch, ignoreCase = true) == true)) }, key = { it.id }) { member ->
                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)) {
                        Row(Modifier.fillMaxWidth().padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(member.displayName, fontWeight = FontWeight.SemiBold)
                                member.username?.let { Text("@$it", style = MaterialTheme.typography.labelSmall) }
                                member.location?.let { Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                            }
                            TextButton(onClick = {
                                scope.launch {
                                    runCatching {
                                        val isFollowing = ScopeRepository.toggleFollow(member.id)
                                        followingIds = if (isFollowing) followingIds + member.id else followingIds - member.id
                                    }.onFailure { errorMessage = it.message }
                                }
                            }) { Text(if (member.id in followingIds) "Following" else "Follow") }
                            TextButton(onClick = { selectedRecipientId = member.id; selectedTab = 3 }) { Text("Message") }
                        }
                    }
                }
            }
            } else if (selectedTab == 2) {
                if (selectedCommunityId == null) {
                    if (!loading && communities.isEmpty()) {
                        item { Text("No communities are available to display yet.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    }
                    items(communities, key = { it.id }) { community ->
                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                            Column(Modifier.padding(15.dp)) {
                                Text(community.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(community.description ?: "A SCOPE community.", style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 6.dp))
                                Button(onClick = {
                                    scope.launch {
                                        runCatching {
                                            ScopeRepository.joinCommunity(community.id)
                                            selectedCommunityId = community.id
                                        }.onFailure { errorMessage = it.message }
                                    }
                                }, modifier = Modifier.padding(top = 10.dp)) { Text("Join and open") }
                            }
                        }
                    }
                } else {
                    val activeCommunity = communities.firstOrNull { it.id == selectedCommunityId }
                    item {
                        TextButton(onClick = { selectedCommunityId = null; communityMessages = emptyList() }) { Text("← Communities") }
                        Text(activeCommunity?.name ?: "Community conversation", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    }
                    items(communityMessages, key = { it.id }) { message ->
                        val isMine = message.senderId == currentUserId
                        var reactions by remember(message.id) { mutableStateOf<List<ScopeMessageReaction>>(emptyList()) }
                        val communityPickerVisible = activeReactionTarget == "community:${message.id}"
                        LaunchedEffect(message.id) { runCatching { reactions = ScopeRepository.loadCommunityMessageReactions(message.id) } }
                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 4.dp), horizontalArrangement = if (isMine) Arrangement.End else Arrangement.Start) {
                            Column(Modifier.widthIn(max = 320.dp)) {
                                Card(
                                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                                    modifier = Modifier.combinedClickable(
                                        onClick = { },
                                        onLongClick = { activeReactionTarget = "community:${message.id}" }
                                    )
                                ) {
                                    Column(Modifier.padding(12.dp)) {
                                        Text(members.firstOrNull { it.id == message.senderId }?.displayName ?: "SCOPE member", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        Text(message.message, style = MaterialTheme.typography.bodyMedium)
                                    }
                                }
                                Row(modifier = Modifier.offset(y = (-7).dp).padding(start = 10.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                                    reactions.groupBy { it.emoji }.forEach { (emoji, reactionItems) ->
                                        Surface(shape = RoundedCornerShape(20.dp), color = MaterialTheme.colorScheme.secondaryContainer) {
                                            Text("$emoji ${reactionItems.size}", modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp), style = MaterialTheme.typography.labelSmall)
                                        }
                                    }
                                    if (communityPickerVisible) {
                                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                            listOf("👍", "❤️", "😂", "😮", "😢", "🙏").forEach { emoji ->
                                                TextButton(onClick = {
                                                    activeReactionTarget = null
                                                    scope.launch {
                                                        runCatching {
                                                            ScopeRepository.toggleCommunityMessageReaction(message.id, emoji)
                                                            reactions = ScopeRepository.loadCommunityMessageReactions(message.id)
                                                        }.onFailure { errorMessage = it.message }
                                                    }
                                                }) { Text(emoji) }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    item {
                        OutlinedTextField(value = communityMessageDraft, onValueChange = { communityMessageDraft = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Write to the community") }, maxLines = 4)
                        Button(onClick = {
                            val body = communityMessageDraft.trim()
                            val communityId = selectedCommunityId
                            if (body.isNotEmpty() && communityId != null) scope.launch {
                                runCatching {
                                    ScopeRepository.sendCommunityMessage(communityId, body)
                                    communityMessageDraft = ""
                                    communityMessages = ScopeRepository.loadCommunityMessages(communityId)
                                }.onFailure { errorMessage = it.message }
                            }
                        }, enabled = communityMessageDraft.isNotBlank(), modifier = Modifier.fillMaxWidth()) { Text("Send to community") }
                    }
                }
            } else if (selectedTab == 6) {
                if (moreSection == null) {
                    val sections = listOf("SCOPE AI", "Music", "Market", "Creator Studio", "SCOPE Live", "SCOPE RACE", "Organizations", "Settings", "Privacy & Feed")
                    items(sections) { section ->
                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp)) {
                            TextButton(onClick = { moreSection = section }, modifier = Modifier.fillMaxWidth()) {
                                Text(section, style = MaterialTheme.typography.titleMedium)
                            }
                        }
                    }
                } else {
                    item {
                        TextButton(onClick = { moreSection = null }) { Text("← More") }
                        Text(moreSection ?: "More", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    }
                    if (moreSection == "Music") {
                        item {
                            Text("SCOPE Music", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                            Text("Search online songs, preview them, save favourites and attach a track to your next post.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            OutlinedTextField(value = musicSearchQuery, onValueChange = { musicSearchQuery = it }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp), label = { Text("Search songs or artists") }, singleLine = true)
                            Button(enabled = musicSearchQuery.isNotBlank() && !musicLoading, onClick = {
                                scope.launch { musicLoading = true; runCatching { musicSearchResults = ScopeRepository.searchOnlineMusic(musicSearchQuery) }.onFailure { errorMessage = it.message }; musicLoading = false }
                            }, modifier = Modifier.fillMaxWidth().padding(top = 6.dp)) { Text(if (musicLoading) "Searching…" else "Search online music") }
                        }
                        item { Text("Saved music", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold) }
                        if (savedMusicTracks.isEmpty()) item { Text("Your saved music will appear here.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                        items(savedMusicTracks, key = { "saved-" + it.id }) { track ->
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) {
                                Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                    AsyncImage(model = track.artworkUrl, contentDescription = track.title, modifier = Modifier.size(54.dp), contentScale = ContentScale.Crop)
                                    Column(Modifier.weight(1f).padding(start = 10.dp)) { Text(track.title, fontWeight = FontWeight.SemiBold); Text(track.artist.orEmpty(), style = MaterialTheme.typography.labelSmall) }
                                    TextButton(onClick = { if (previewTrackKey == "saved-" + track.id) stopMusicPreview() else playMusicPreview(track.previewUrl, "saved-" + track.id) }) { Text(if (previewTrackKey == "saved-" + track.id) "Stop" else "Preview") }
                                    TextButton(onClick = { selectedMusicTrackId = track.id; selectedMusicTrackTitle = track.title + (track.artist?.let { " — " + it } ?: ""); selectedTab = 0; moreSection = ""; stopMusicPreview() }) { Text("Use") }
                                }
                            }
                        }
                        item { Text("Online search results", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp)) }
                        if (musicSearchResults.isEmpty() && musicSearchQuery.isNotBlank() && !musicLoading) item { Text("No tracks found. Try another artist or title.") }
                        items(musicSearchResults, key = { "search-" + it.providerTrackId }) { track ->
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) {
                                Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                    AsyncImage(model = track.artworkUrl, contentDescription = track.title, modifier = Modifier.size(54.dp), contentScale = ContentScale.Crop)
                                    Column(Modifier.weight(1f).padding(start = 10.dp)) { Text(track.title, fontWeight = FontWeight.SemiBold); Text(track.artist.orEmpty(), style = MaterialTheme.typography.labelSmall); Text(track.album.orEmpty(), style = MaterialTheme.typography.labelSmall) }
                                    TextButton(enabled = !track.previewUrl.isNullOrBlank(), onClick = { if (previewTrackKey == "search-" + track.providerTrackId) stopMusicPreview() else playMusicPreview(track.previewUrl, "search-" + track.providerTrackId) }) { Text(if (previewTrackKey == "search-" + track.providerTrackId) "Stop" else "Preview") }
                                    TextButton(enabled = !track.previewUrl.isNullOrBlank(), onClick = {
                                        scope.launch {
                                            runCatching {
                                                val trackId = ScopeRepository.registerAppleMusicTrack(track)
                                                ScopeRepository.saveMusicTrack(trackId)
                                                selectedMusicTrackId = trackId
                                                selectedMusicTrackTitle = track.title + (track.artist?.let { " — " + it } ?: "")
                                                savedMusicTracks = ScopeRepository.loadSavedMusicTracks()
                                                stopMusicPreview(); selectedTab = 0; moreSection = ""
                                            }.onFailure { errorMessage = it.message }
                                        }
                                    }) { Text("Use in post") }
                                }
                            }
                        }
                    } else if (moreSection == "Market") {
                        item {
                            Text("SCOPE Market", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                            Text("Explore products and services, or manage your own listings.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Row(horizontalArrangement = Arrangement.spacedBy(7.dp), modifier = Modifier.padding(vertical = 8.dp)) {
                                listOf("Explore", "Saved", "Sell", "My Listings", "Purchases").forEach { mode -> Button(onClick = { marketMode = mode }, enabled = marketMode != mode) { Text(mode) } }
                            }
                        }
                        if (marketMode == "Sell") {
                            item {
                                Text("Create a market listing", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                                OutlinedTextField(value = marketProductName, onValueChange = { marketProductName = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Product / service name") }, singleLine = true)
                                OutlinedTextField(value = marketProductDescription, onValueChange = { marketProductDescription = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Description") }, minLines = 3)
                                OutlinedTextField(value = marketProductCategory, onValueChange = { marketProductCategory = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Category") }, singleLine = true)
                                OutlinedTextField(value = marketProductPrice, onValueChange = { marketProductPrice = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Price (optional)") }, singleLine = true)
                                OutlinedTextField(value = marketProductCurrency, onValueChange = { marketProductCurrency = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Currency (KES, USD…)") }, singleLine = true)
                                OutlinedTextField(value = marketProductCondition, onValueChange = { marketProductCondition = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Condition") }, singleLine = true)
                                OutlinedTextField(value = marketProductLocation, onValueChange = { marketProductLocation = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Location") }, singleLine = true)
                                OutlinedTextField(value = marketContactMethod, onValueChange = { marketContactMethod = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Contact method (in_app / WhatsApp / email)") }, singleLine = true)
                                OutlinedTextField(value = marketContactDetails, onValueChange = { marketContactDetails = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Contact details (optional)") }, singleLine = true)
                                Button(enabled = marketProductName.isNotBlank(), onClick = {
                                    scope.launch { runCatching { ScopeRepository.publishMarketProduct(marketProductName, marketProductDescription, marketProductCategory, marketProductPrice.toDoubleOrNull(), marketProductCurrency.ifBlank { "KES" }, marketProductCondition.ifBlank { "new" }, marketProductLocation, marketContactMethod.ifBlank { "in_app" }, marketContactDetails); marketProducts = ScopeRepository.loadMarketProducts(); myMarketProducts = ScopeRepository.loadMyMarketProducts(); marketMode = "My Listings"; marketProductName = ""; marketProductDescription = ""; marketProductPrice = "" }.onFailure { errorMessage = it.message } }
                                }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("Publish listing") }
                            }
                        } else {
                            if (marketMode == "Explore" || marketMode == "Saved") {
                                item {
                                    OutlinedTextField(value = marketSearch, onValueChange = { marketSearch = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Search products, services, categories and locations") }, singleLine = true)
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedTextField(value = marketCategoryFilter, onValueChange = { marketCategoryFilter = it }, modifier = Modifier.weight(1f), label = { Text("Category") }, singleLine = true)
                                        OutlinedTextField(value = marketConditionFilter, onValueChange = { marketConditionFilter = it }, modifier = Modifier.weight(1f), label = { Text("Condition") }, singleLine = true)
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedTextField(value = marketLocationFilter, onValueChange = { marketLocationFilter = it }, modifier = Modifier.weight(1f), label = { Text("Location") }, singleLine = true)
                                        OutlinedTextField(value = marketMaxPrice, onValueChange = { marketMaxPrice = it }, modifier = Modifier.weight(1f), label = { Text("Max price") }, singleLine = true)
                                    }
                                }
                                val visibleMarket = marketProducts.filter { product ->
                                    (marketMode != "Saved" || product.id in savedMarketProductIds) &&
                                        (marketSearch.isBlank() || listOf(product.productName, product.description.orEmpty(), product.category.orEmpty(), product.location.orEmpty()).any { value -> value.contains(marketSearch, ignoreCase = true) }) &&
                                        (marketCategoryFilter.isBlank() || product.category.orEmpty().contains(marketCategoryFilter, ignoreCase = true)) &&
                                        (marketConditionFilter.isBlank() || product.productCondition.orEmpty().contains(marketConditionFilter, ignoreCase = true)) &&
                                        (marketLocationFilter.isBlank() || product.location.orEmpty().contains(marketLocationFilter, ignoreCase = true)) &&
                                        (marketMaxPrice.toDoubleOrNull()?.let { max -> product.price == null || product.price <= max } ?: true)
                                }
                                if (visibleMarket.isEmpty()) item { Text("No active listings match your search yet.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                                items(visibleMarket, key = { it.id }) { product ->
                                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)) {
                                        Column(Modifier.padding(13.dp)) {
                                            Text(product.productName, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                                            Text(product.description.orEmpty(), style = MaterialTheme.typography.bodyMedium)
                                            Text(product.price?.let { product.currency + " " + it } ?: "Price on request", style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top = 6.dp))
                                            Text(listOfNotNull(product.category, product.productCondition, product.location).joinToString(" · "), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                                TextButton(onClick = {
                                                    if (product.contactMethod == "whatsapp" && !product.contactDetails.isNullOrBlank()) runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + product.contactDetails.filter { it.isDigit() }))) }.onFailure { errorMessage = it.message }
                                                    else { selectedRecipientId = product.sellerId; selectedTab = 3 }
                                                }) { Text("Contact seller") }
                                                TextButton(onClick = {
                                                    scope.launch {
                                                        runCatching {
                                                            val saved = ScopeRepository.toggleMarketProductSave(product.id)
                                                            savedMarketProductIds = if (saved) savedMarketProductIds + product.id else savedMarketProductIds - product.id
                                                        }.onFailure { errorMessage = it.message ?: "Unable to save this listing." }
                                                    }
                                                }) { Text(if (product.id in savedMarketProductIds) "Saved ✓" else "Save") }
                                                if (product.price != null && product.sellerId != currentUserId) {
                                                    TextButton(onClick = {
                                                        scope.launch {
                                                            runCatching {
                                                                val reference = ScopeRepository.requestMarketPurchase(product)
                                                                marketPurchases = ScopeRepository.loadMarketPurchases()
                                                                errorMessage = "Purchase request $reference recorded. Payment has not been collected."
                                                                marketMode = "Purchases"
                                                            }.onFailure { errorMessage = it.message ?: "Unable to create purchase request." }
                                                        }
                                                    }) { Text("Request purchase") }
                                                }
                                            }
                                        }
                                    }
                                }
                            } else if (marketMode == "Purchases") {
                                if (marketPurchases.isEmpty()) item { Text("No purchase requests yet.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                                items(marketPurchases, key = { it.id }) { purchase ->
                                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)) {
                                        Column(Modifier.padding(12.dp)) {
                                            Text((marketProducts + myMarketProducts).firstOrNull { it.id == purchase.productId }?.productName ?: "Market item", fontWeight = FontWeight.SemiBold)
                                            Text(if (purchase.buyerId == currentUserId) "You requested this purchase" else "Purchase request received", style = MaterialTheme.typography.labelSmall)
                                            Text("Order " + purchase.orderReference.orEmpty(), fontWeight = FontWeight.Medium)
                                            Text(purchase.currency + " " + purchase.totalAmount + " · Qty " + purchase.quantity)
                                            Text(purchase.purchaseStatus.replaceFirstChar { it.uppercase() } + " · " + purchase.paymentStatus.replaceFirstChar { it.uppercase() }, style = MaterialTheme.typography.labelSmall)
                                            Text("Payment is not collected by SCOPE. Contact the seller to arrange payment and delivery.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                }
                            } else {
                                if (myMarketProducts.isEmpty()) item { Text("You have not published any market listings yet.") }
                                items(myMarketProducts, key = { it.id }) { product ->
                                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)) {
                                        Column(Modifier.padding(13.dp)) {
                                            Text(product.productName, fontWeight = FontWeight.SemiBold)
                                            Text(product.listingStatus.orEmpty(), style = MaterialTheme.typography.labelSmall)
                                            TextButton(onClick = { scope.launch { runCatching { ScopeRepository.updateMarketListingStatus(product.id, if (product.listingStatus == "active") "paused" else "active"); myMarketProducts = ScopeRepository.loadMyMarketProducts(); marketProducts = ScopeRepository.loadMarketProducts() }.onFailure { errorMessage = it.message } } }) { Text(if (product.listingStatus == "active") "Pause listing" else "Reactivate listing") }
                                        }
                                    }
                                }
                            }
                        }
                    } else if (moreSection == "SCOPE AI") {
                        item {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("SCOPE AI", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                Button(onClick = {
                                    scope.launch {
                                        runCatching {
                                            val created = ScopeRepository.createAiConversation()
                                            aiConversations = listOf(created) + aiConversations
                                            selectedAiConversationId = created.id
                                            aiMessages = emptyList()
                                        }.onFailure { errorMessage = it.message }
                                    }
                                }) { Text("New chat") }
                            }
                        }
                        if (aiConversations.isNotEmpty()) {
                            item {
                                Text("Your saved chats", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    aiConversations.take(5).forEach { conversation ->
                                        TextButton(onClick = { selectedAiConversationId = conversation.id }) {
                                            Text((if (selectedAiConversationId == conversation.id) "• " else "") + conversation.title.take(18))
                                        }
                                    }
                                }
                            }
                        }
                        if (selectedAiConversationId == null) {
                            item { Text("Start a conversation. Your chats are saved to your SCOPE account.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                        }
                        items(aiMessages, key = { it.id }) { aiMessage ->
                            Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = if (aiMessage.role == "user") Arrangement.End else Arrangement.Start) {
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = if (aiMessage.role == "user") MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                                    modifier = Modifier.widthIn(max = 340.dp)
                                ) {
                                    Column(Modifier.padding(13.dp)) {
                                        Text(aiMessage.content, style = MaterialTheme.typography.bodyMedium)
                                        aiMessage.mediaUrl?.let { mediaUrl ->
                                            if (aiMessage.mediaType == "video") {
                                                AndroidView(
                                                    factory = { viewContext ->
                                                        VideoView(viewContext).apply {
                                                            tag = mediaUrl
                                                            setVideoURI(Uri.parse(mediaUrl))
                                                            setMediaController(MediaController(viewContext))
                                                            setOnPreparedListener { player -> player.isLooping = true; start() }
                                                        }
                                                    },
                                                    modifier = Modifier.fillMaxWidth().height(250.dp).padding(top = 8.dp)
                                                )
                                            } else {
                                                AsyncImage(model = mediaUrl, contentDescription = "SCOPE AI generated image",
                                                    modifier = Modifier.fillMaxWidth().height(240.dp).padding(top = 8.dp), contentScale = ContentScale.Fit)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        aiGeneratedBitmap?.let { bitmap ->
                            item {
                                Image(bitmap = bitmap.asImageBitmap(), contentDescription = "Image generated by SCOPE AI",
                                    modifier = Modifier.fillMaxWidth().height(280.dp), contentScale = ContentScale.Fit)
                            }
                        }
                        if (aiThinking || aiImageGenerating || aiVideoGenerating) {
                            item { Row(verticalAlignment = Alignment.CenterVertically) { CircularProgressIndicator(modifier = Modifier.width(18.dp).height(18.dp), strokeWidth = 2.dp); Text(if (aiVideoGenerating) "SCOPE AI is creating your video…" else if (aiImageGenerating) "SCOPE AI is creating your image…" else "SCOPE AI is thinking…", modifier = Modifier.padding(start = 9.dp)) } }
                        }
                        item {
                            OutlinedTextField(value = aiDraft, onValueChange = { aiDraft = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Ask SCOPE AI") }, minLines = 2, maxLines = 6)
                            Button(
                                enabled = aiDraft.isNotBlank() && !aiThinking && !aiImageGenerating && !aiVideoGenerating,
                                onClick = {
                                    val prompt = aiDraft.trim()
                                    scope.launch {
                                        aiThinking = true
                                        try {
                                            var conversationId = selectedAiConversationId
                                            if (conversationId == null) {
                                                val created = ScopeRepository.createAiConversation()
                                                conversationId = created.id
                                                selectedAiConversationId = conversationId
                                                aiConversations = listOf(created) + aiConversations
                                            }
                                            if (aiMessages.isEmpty()) ScopeRepository.renameAiConversation(conversationId!!, prompt)
                                            ScopeRepository.saveAiMessage(conversationId!!, "user", prompt)
                                            aiDraft = ""
                                            aiMessages = ScopeRepository.loadAiMessages(conversationId)
                                            val history = aiMessages.map { it.role to it.content }
                                            val answer = ScopeRepository.askScopeAi(history)
                                            ScopeRepository.saveAiMessage(conversationId, "assistant", answer)
                                            aiMessages = ScopeRepository.loadAiMessages(conversationId)
                                            aiConversations = ScopeRepository.loadAiConversations()
                                        } catch (error: Exception) {
                                            errorMessage = error.message ?: "SCOPE AI could not complete that request."
                                        } finally {
                                            aiThinking = false
                                        }
                                    }
                                },
                                modifier = Modifier.fillMaxWidth().padding(top = 8.dp)
                            ) { Text(if (aiThinking) "Thinking…" else "Send to SCOPE AI") }
                            TextButton(
                                enabled = aiDraft.isNotBlank() && !aiImageGenerating && !aiVideoGenerating && !aiThinking,
                                onClick = {
                                    val prompt = aiDraft.trim()
                                    scope.launch {
                                        aiImageGenerating = true
                                        try {
                                            var conversationId = selectedAiConversationId
                                            if (conversationId == null) {
                                                val created = ScopeRepository.createAiConversation()
                                                conversationId = created.id
                                                selectedAiConversationId = conversationId
                                                aiConversations = listOf(created) + aiConversations
                                            }
                                            val bytes = ScopeRepository.generateScopeAiImage(prompt)
                                            aiGeneratedBitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                                            val imageUrl = ScopeRepository.uploadAiImage(bytes)
                                            if (aiMessages.isEmpty()) ScopeRepository.renameAiConversation(conversationId!!, prompt)
                                            ScopeRepository.saveAiMessage(conversationId!!, "user", "Create an image: " + prompt)
                                            ScopeRepository.saveAiMessage(conversationId, "assistant", "SCOPE AI generated an image for this prompt.", imageUrl, "image")
                                            aiMessages = ScopeRepository.loadAiMessages(conversationId)
                                            aiConversations = ScopeRepository.loadAiConversations()
                                        } catch (error: Exception) {
                                            errorMessage = error.message ?: "SCOPE AI could not create that image."
                                        } finally {
                                            aiImageGenerating = false
                                        }
                                    }
                                }
                            ) { Text("Create image") }
                            TextButton(
                                enabled = aiDraft.isNotBlank() && !aiImageGenerating && !aiVideoGenerating && !aiThinking,
                                onClick = {
                                    val prompt = aiDraft.trim()
                                    scope.launch {
                                        aiVideoGenerating = true
                                        try {
                                            var conversationId = selectedAiConversationId
                                            if (conversationId == null) {
                                                val created = ScopeRepository.createAiConversation()
                                                conversationId = created.id
                                                selectedAiConversationId = conversationId
                                                aiConversations = listOf(created) + aiConversations
                                            }
                                            if (aiMessages.isEmpty()) ScopeRepository.renameAiConversation(conversationId!!, prompt)
                                            ScopeRepository.saveAiMessage(conversationId!!, "user", "Create a video: " + prompt)
                                            val generatedUrl = ScopeRepository.generateScopeAiVideo(prompt)
                                            val storedUrl = ScopeRepository.uploadAiVideoFromUrl(generatedUrl)
                                            ScopeRepository.saveAiMessage(conversationId, "assistant", "SCOPE AI created a 5-second video with audio.", storedUrl, "video")
                                            aiDraft = ""
                                            aiMessages = ScopeRepository.loadAiMessages(conversationId)
                                            aiConversations = ScopeRepository.loadAiConversations()
                                        } catch (error: Exception) {
                                            errorMessage = error.message ?: "SCOPE AI could not create that video."
                                        } finally { aiVideoGenerating = false }
                                    }
                                }
                            ) { Text(if (aiVideoGenerating) "Creating video…" else "Create video") }
                            Text("Video generation uses a paid third-party model; a 5-second 720p clip with audio is approximately $0.25 at the listed rate. Review usage before creating.", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("SCOPE AI can help with learning, research, writing, planning, image and video creation.", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 7.dp))
                        }
                    } else if (moreSection == "Reels") {
                        if (reels.isEmpty() && !loading) {
                            item { Text("No Reels are available yet. Video posts will appear here.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                        }
                        items(reels, key = { "reel:${it.id}" }) { reel ->
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)) {
                                Column(Modifier.padding(12.dp)) {
                                    Text(members.firstOrNull { it.id == reel.userId }?.displayName ?: "SCOPE creator",
                                        fontWeight = FontWeight.SemiBold)
                                    reel.content?.let { Text(it, modifier = Modifier.padding(vertical = 7.dp)) }
                                    reel.videoUrl?.let { videoUrl ->
                                        AndroidView(
                                            factory = { viewContext ->
                                                VideoView(viewContext).apply {
                                                    tag = videoUrl
                                                    setVideoURI(Uri.parse(videoUrl))
                                                    setMediaController(MediaController(viewContext))
                                                    setOnPreparedListener { player -> player.isLooping = true; start() }
                                                }
                                            },
                                            update = { video ->
                                                if (video.tag != videoUrl) {
                                                    video.tag = videoUrl
                                                    video.setVideoURI(Uri.parse(videoUrl))
                                                    video.setOnPreparedListener { player -> player.isLooping = true; video.start() }
                                                }
                                            },
                                            modifier = Modifier.fillMaxWidth().height(520.dp)
                                        )
                                    } ?: Text("This Reel does not have a playable video URL.")
                                }
                            }
                        }
                    } else if (moreSection == "Creator Studio") {
                        val verifiedFollowers = creatorEligibility?.followerCount ?: creatorMode?.followerCount ?: 0
                        val activationThreshold = creatorMode?.activationThreshold ?: 500
                        item {
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                                Column(Modifier.padding(15.dp)) {
                                    Text("Creator mode", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                    Text("Creator Studio is available to explore. Creator mode activates at 500 genuine, verified followers.", modifier = Modifier.padding(top = 6.dp))
                                    Text("Verified followers: $verifiedFollowers / $activationThreshold", color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top = 8.dp))
                                    Text(if (creatorMode?.enabled == true) "Creator mode: active" else "Creator mode: preview", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 6.dp))
                                }
                            }
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                                Column(Modifier.padding(15.dp)) {
                                    Text("Monetization eligibility", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                    Text("Advanced monetization requires 5,000 genuine followers and platform eligibility checks.", modifier = Modifier.padding(top = 6.dp))
                                    Text("Progress: $verifiedFollowers / 5,000", color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top = 8.dp))
                                    Text(if (creatorEligibility?.monetizationEligible == true) "Eligible" else "Not yet eligible", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 6.dp))
                                }
                            }
                            Text("Creator drafts", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            OutlinedTextField(value = creatorDraftTitle, onValueChange = { creatorDraftTitle = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Draft title (optional)") }, singleLine = true)
                            OutlinedTextField(value = creatorDraftContent, onValueChange = { creatorDraftContent = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Draft content") }, minLines = 4, maxLines = 8)
                            Button(onClick = {
                                scope.launch {
                                    runCatching {
                                        ScopeRepository.saveCreatorDraft(creatorDraftTitle, creatorDraftContent)
                                        creatorDraftTitle = ""
                                        creatorDraftContent = ""
                                        creatorDrafts = ScopeRepository.loadCreatorDrafts()
                                    }.onFailure { errorMessage = it.message }
                                }
                            }, enabled = creatorDraftContent.isNotBlank(), modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("Save draft") }
                        }
                        items(creatorDrafts, key = { it.id }) { draftItem ->
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)) {
                                Column(Modifier.padding(12.dp)) {
                                    Text(draftItem.title ?: "Untitled draft", fontWeight = FontWeight.SemiBold)
                                    Text(draftItem.content, maxLines = 4)
                                    Text(draftItem.createdAt ?: "", style = MaterialTheme.typography.labelSmall)
                                }
                            }
                        }
                    } else if (moreSection == "Privacy & Feed") {
                        val prefs = userSettings
                        if (prefs != null) {
                            item {
                                Text("Privacy and discovery", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                TextButton(onClick = {
                                    val next = when (prefs.profileVisibility) { "public" -> "followers"; "followers" -> "private"; else -> "public" }
                                    val updated = prefs.copy(profileVisibility = next)
                                    userSettings = updated
                                    scope.launch { runCatching { ScopeRepository.saveUserSettings(updated) }.onFailure { errorMessage = it.message } }
                                }) { Text("Profile visibility: ${prefs.profileVisibility ?: "public"} (change)") }
                            }
                            val privacyOptions = listOf(
                                "Show online status" to (prefs.showOnlineStatus ?: true),
                                "Allow profile search" to (prefs.allowProfileSearch ?: true),
                                "Allow message requests" to (prefs.allowMessageRequests ?: true),
                                "Allow tagging" to (prefs.allowTagging ?: true),
                                "Show follower list" to (prefs.showFollowerList ?: true),
                                "Show following list" to (prefs.showFollowingList ?: true),
                                "Allow messages from unknown members" to (prefs.allowUnknownMessages ?: false),
                                "Allow comments from unknown members" to (prefs.allowUnknownComments ?: true),
                                "Require approval for tags" to (prefs.requireTagApproval ?: true),
                                "Hide activity from non-followers" to (prefs.hideActivityFromNonfollowers ?: false),
                                "Filter sensitive content" to (prefs.filterSensitiveContent ?: true),
                                "Hide violent content" to (prefs.hideViolentContent ?: true),
                                "Hide adult content" to (prefs.hideAdultContent ?: true),
                                "Hide harassment" to (prefs.hideHarassmentContent ?: true),
                                "Hide spam" to (prefs.hideSpamContent ?: true),
                                "Allow educational sensitive content" to (prefs.allowEducationalSensitiveContent ?: true)
                            )
                            items(privacyOptions) { option ->
                                Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text(option.first, modifier = Modifier.weight(1f))
                                    Switch(checked = option.second, onCheckedChange = { enabled ->
                                        val updated = when (option.first) {
                                            "Show online status" -> prefs.copy(showOnlineStatus = enabled)
                                            "Allow profile search" -> prefs.copy(allowProfileSearch = enabled)
                                            "Allow message requests" -> prefs.copy(allowMessageRequests = enabled)
                                            "Allow tagging" -> prefs.copy(allowTagging = enabled)
                                            "Show follower list" -> prefs.copy(showFollowerList = enabled)
                                            "Show following list" -> prefs.copy(showFollowingList = enabled)
                                            "Allow messages from unknown members" -> prefs.copy(allowUnknownMessages = enabled)
                                            "Allow comments from unknown members" -> prefs.copy(allowUnknownComments = enabled)
                                            "Require approval for tags" -> prefs.copy(requireTagApproval = enabled)
                                            "Hide activity from non-followers" -> prefs.copy(hideActivityFromNonfollowers = enabled)
                                            "Filter sensitive content" -> prefs.copy(filterSensitiveContent = enabled)
                                            "Hide violent content" -> prefs.copy(hideViolentContent = enabled)
                                            "Hide adult content" -> prefs.copy(hideAdultContent = enabled)
                                            "Hide harassment" -> prefs.copy(hideHarassmentContent = enabled)
                                            "Hide spam" -> prefs.copy(hideSpamContent = enabled)
                                            else -> prefs.copy(allowEducationalSensitiveContent = enabled)
                                        }
                                        userSettings = updated
                                        scope.launch { runCatching { ScopeRepository.saveUserSettings(updated) }.onFailure { errorMessage = it.message } }
                                    })
                                }
                            }
                            item {
                                TextButton(onClick = {
                                    val next = when (prefs.preferredAiContent) { "all" -> "ai_only"; "ai_only" -> "non_ai_only"; else -> "all" }
                                    val updated = prefs.copy(preferredAiContent = next)
                                    userSettings = updated
                                    scope.launch { runCatching { ScopeRepository.saveUserSettings(updated) }.onFailure { errorMessage = it.message } }
                                }) { Text("AI content filter: ${prefs.preferredAiContent ?: "all"} (change)") }
                            }
                        } else { item { CircularProgressIndicator() } }
                    } else if (moreSection == "Settings") {
                        item {
                            Text("Chat appearance", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text("Choose how your sent and received messages look.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("Sent messages", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                listOf("blue", "grey", "green", "purple").forEach { theme ->
                                    TextButton(onClick = {
                                        sentBubbleTheme = theme
                                        chatPreferences.edit().putString("sent_bubble", theme).apply()
                                    }) { Text((if (sentBubbleTheme == theme) "✓ " else "") + theme.replaceFirstChar { it.uppercase() }) }
                                }
                            }
                            Text("Received messages", style = MaterialTheme.typography.labelLarge)
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                listOf("grey", "blue", "green", "purple").forEach { theme ->
                                    TextButton(onClick = {
                                        receivedBubbleTheme = theme
                                        chatPreferences.edit().putString("received_bubble", theme).apply()
                                    }) { Text((if (receivedBubbleTheme == theme) "✓ " else "") + theme.replaceFirstChar { it.uppercase() }) }
                                }
                            }
                        }
                        item {
                            TextButton(onClick = { showLogoutConfirm = true }) {
                                Text("Log out", color = MaterialTheme.colorScheme.error)
                            }
                        }
                        if (showLogoutConfirm) {
                            item {
                                AlertDialog(
                                    onDismissRequest = { showLogoutConfirm = false },
                                    title = { Text("Log out?") },
                                    text = { Text("Are you sure you want to log out?") },
                                    confirmButton = {
                                        TextButton(onClick = {
                                            showLogoutConfirm = false
                                            scope.launch {
                                                runCatching { ScopeRepository.removePushTokensOnSignOut() }
                                                runCatching { ScopeBackend.client.auth.signOut() }
                                                onSignOut()
                                            }
                                        }) { Text("Log out") }
                                    },
                                    dismissButton = {
                                        TextButton(onClick = { showLogoutConfirm = false }) { Text("Cancel") }
                                    }
                                )
                            }
                        }
                        val prefs = notificationPreferences
                        if (prefs != null) {
                            item {
                                Text("Notifications", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text("Control SCOPE alerts here. Android permission and notification-channel controls remain available in your phone Settings.", color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(vertical = 6.dp))
                                if (!notificationGranted && Build.VERSION.SDK_INT >= 33) {
                                    Button(onClick = { notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) }) { Text("Allow phone notifications") }
                                }
                            }
                            val notificationOptions = listOf(
                                "In-app alerts" to prefs.inAppEnabled,
                                "Push notifications" to prefs.pushEnabled,
                                "Email notifications" to prefs.emailEnabled,
                                "Messages" to prefs.messageNotifications,
                                "Comments" to prefs.commentNotifications,
                                "Replies" to prefs.replyNotifications,
                                "Mentions" to prefs.mentionNotifications,
                                "Reactions" to prefs.reactionNotifications,
                                "Opportunities" to prefs.opportunityNotifications,
                                "Announcements" to prefs.announcementNotifications
                            )
                            items(notificationOptions) { option ->
                                Row(modifier = Modifier.fillMaxWidth().padding(vertical = 5.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text(option.first, modifier = Modifier.weight(1f))
                                    Switch(checked = option.second, onCheckedChange = { enabled ->
                                        val updated = when (option.first) {
                                            "In-app alerts" -> prefs.copy(inAppEnabled = enabled)
                                            "Push notifications" -> prefs.copy(pushEnabled = enabled)
                                            "Email notifications" -> prefs.copy(emailEnabled = enabled)
                                            "Messages" -> prefs.copy(messageNotifications = enabled)
                                            "Comments" -> prefs.copy(commentNotifications = enabled)
                                            "Replies" -> prefs.copy(replyNotifications = enabled)
                                            "Mentions" -> prefs.copy(mentionNotifications = enabled)
                                            "Reactions" -> prefs.copy(reactionNotifications = enabled)
                                            "Opportunities" -> prefs.copy(opportunityNotifications = enabled)
                                            else -> prefs.copy(announcementNotifications = enabled)
                                        }
                                        notificationPreferences = updated
                                        scope.launch { runCatching { ScopeRepository.saveNotificationPreferences(updated) }.onFailure { errorMessage = it.message } }
                                    })
                                }
                            }
                        } else { item { CircularProgressIndicator() } }
                    } else if (moreSection == "Organizations") {
                        if (organizationProfile != null) {
                            item {
                                Text("Organization workspace", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                Row(modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    listOf("Overview", "Departments", "Events", "Projects", "People", "Applications", "Partnerships", "Campaigns", "Notices", "Compliance", "Certificates", "Resources", "Surveys", "Analytics", "Invitations", "Join Requests", "Enquiries", "Messages", "Activity Log", "Followers", "External Links", "Staff Roles", "Staff Assignments", "Event Attendance", "Event Waitlist", "Verification", "Exports", "Recruitment Stages", "Interviews", "Collaborators", "Ownership", "Recovery", "QR Centre").forEach { section ->
                                        TextButton(onClick = { organizationWorkspaceSection = section }) { Text((if (organizationWorkspaceSection == section) "• " else "") + section) }
                                    }
                                }
                            }
                            when (organizationWorkspaceSection) {
                                "Overview" -> item {
                                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp)) {
                                        Column(Modifier.padding(14.dp)) {
                                            Text(organizationProfile?.organizationName.orEmpty(), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                            Text(organizationDescription, style = MaterialTheme.typography.bodyMedium)
                                            Text(organizationCategory + " · " + organizationCountry, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(top = 6.dp))
                                            Text("Departments: " + organizationDepartments.size + "   Events: " + organizationEvents.size, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 8.dp))
                                            Text("Projects: " + organizationProjects.size + "   Team members: " + organizationStaff.size, style = MaterialTheme.typography.labelMedium)
                                        }
                                    }
                                }
                                "Departments" -> {
                                    item {
                                        OutlinedTextField(value = newDepartmentName, onValueChange = { newDepartmentName = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Department name") }, singleLine = true)
                                        OutlinedTextField(value = newDepartmentDescription, onValueChange = { newDepartmentDescription = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Description") }, minLines = 2)
                                        Button(enabled = newDepartmentName.isNotBlank(), onClick = {
                                            val orgId = organizationProfile?.id ?: return@Button
                                            scope.launch { runCatching { ScopeRepository.createOrganizationDepartment(orgId, newDepartmentName, newDepartmentDescription); organizationDepartments = ScopeRepository.loadOrganizationDepartments(orgId); newDepartmentName = ""; newDepartmentDescription = "" }.onFailure { errorMessage = it.message } }
                                        }, modifier = Modifier.fillMaxWidth()) { Text("Add department") }
                                    }
                                    if (organizationDepartments.isEmpty()) item { Text("No departments have been added yet.") }
                                    items(organizationDepartments, key = { it.id }) { department ->
                                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) { Column(Modifier.padding(12.dp)) { Text(department.departmentName, fontWeight = FontWeight.SemiBold); Text(department.description.orEmpty()); Text(if (department.isActive) "Active" else "Inactive", style = MaterialTheme.typography.labelSmall) } }
                                    }
                                }
                                "Events" -> {
                                    item {
                                        OutlinedTextField(value = newEventTitle, onValueChange = { newEventTitle = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Event title") }, singleLine = true)
                                        OutlinedTextField(value = newEventDescription, onValueChange = { newEventDescription = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Event description") }, minLines = 2)
                                        OutlinedTextField(value = newEventStart, onValueChange = { newEventStart = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Start time (ISO, e.g. 2027-01-15T09:00:00Z)") }, singleLine = true)
                                        OutlinedTextField(value = newEventLocation, onValueChange = { newEventLocation = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Location / online link") }, singleLine = true)
                                        Button(enabled = newEventTitle.isNotBlank() && newEventStart.isNotBlank(), onClick = {
                                            val orgId = organizationProfile?.id ?: return@Button
                                            scope.launch { runCatching { ScopeRepository.createOrganizationEvent(orgId, newEventTitle, newEventDescription, newEventStart, newEventLocation); organizationEvents = ScopeRepository.loadOrganizationEvents(orgId); newEventTitle = ""; newEventDescription = ""; newEventStart = ""; newEventLocation = "" }.onFailure { errorMessage = it.message } }
                                        }, modifier = Modifier.fillMaxWidth()) { Text("Create event") }
                                    }
                                    if (organizationEvents.isEmpty()) item { Text("No organization events have been created yet.") }
                                    items(organizationEvents, key = { it.id }) { event ->
                                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) { Column(Modifier.padding(12.dp)) { Text(event.title, fontWeight = FontWeight.SemiBold); Text(event.description.orEmpty()); Text(event.eventType + " · " + (event.location ?: "Online"), style = MaterialTheme.typography.labelSmall) } }
                                    }
                                }
                                "Projects" -> {
                                    item {
                                        OutlinedTextField(value = newProjectName, onValueChange = { newProjectName = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Project name") }, singleLine = true)
                                        OutlinedTextField(value = newProjectType, onValueChange = { newProjectType = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Project type / area") }, singleLine = true)
                                        OutlinedTextField(value = newProjectDescription, onValueChange = { newProjectDescription = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Project description") }, minLines = 3)
                                        Button(enabled = newProjectName.isNotBlank(), onClick = {
                                            val orgId = organizationProfile?.id ?: return@Button
                                            scope.launch { runCatching { ScopeRepository.createOrganizationProject(orgId, newProjectName, newProjectDescription, newProjectType); organizationProjects = ScopeRepository.loadOrganizationProjects(orgId); newProjectName = ""; newProjectDescription = "" }.onFailure { errorMessage = it.message } }
                                        }, modifier = Modifier.fillMaxWidth()) { Text("Create project") }
                                    }
                                    if (organizationProjects.isEmpty()) item { Text("No projects have been added yet.") }
                                    items(organizationProjects, key = { it.id }) { project ->
                                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) { Column(Modifier.padding(12.dp)) { Text(project.projectName, fontWeight = FontWeight.SemiBold); Text(project.description.orEmpty()); Text(project.projectType + " · " + project.status + " · " + project.progressPercentage + "%", style = MaterialTheme.typography.labelSmall) } }
                                    }
                                }
                                "People" -> {
                                    if (organizationStaff.isEmpty()) item { Text("No team members have been added yet.") }
                                    items(organizationStaff, key = { it.id }) { staff ->
                                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) { Column(Modifier.padding(12.dp)) { Text(members.firstOrNull { it.id == staff.userId }?.displayName ?: "SCOPE member", fontWeight = FontWeight.SemiBold); Text(staff.jobTitle.orEmpty()); Text(staff.staffRole + " · " + staff.employmentStatus, style = MaterialTheme.typography.labelSmall) } }
                                    }
                                }
                                "QR Centre" -> {
                                    item {
                                    Text("QR Centre", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                    Text("Create a scannable code for the organization, departments, events, projects, records, staff or attendance.", style = MaterialTheme.typography.bodySmall)
                                    OutlinedTextField(value = organizationQrType, onValueChange = { organizationQrType = it }, modifier = Modifier.fillMaxWidth(), label = { Text("QR type") }, singleLine = true)
                                    OutlinedTextField(value = organizationQrTarget, onValueChange = { organizationQrTarget = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Record ID or tracking reference (optional)") }, singleLine = true)
                                    Button(onClick = {
                                        val orgId = organizationProfile?.id ?: return@Button
                                        scope.launch {
                                            runCatching {
                                                val token = ScopeRepository.createOrganizationQrCode(orgId, organizationQrType, organizationQrTarget.trim(), organizationQrType + " QR")
                                                val payload = "https://scope-social.hamjuma66.workers.dev/?scope_qr=" + token
                                                organizationQrBitmap = makeQrBitmap(payload)
                                                organizationQrCodes = ScopeRepository.loadOrganizationQrCodes(orgId)
                                            }.onFailure { errorMessage = it.message }
                                        }
                                    }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("Generate and save QR code") }
                                    organizationQrBitmap?.let { bitmap -> Image(bitmap = bitmap.asImageBitmap(), contentDescription = "Organization QR code", modifier = Modifier.fillMaxWidth().height(280.dp), contentScale = ContentScale.Fit) }
                                    Text("Saved QR codes: " + organizationQrCodes.size, style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 8.dp))
                                    }
                                    items(organizationQrCodes, key = { it.qrToken }) { qr ->
                                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp)) {
                                            Column(Modifier.padding(10.dp)) {
                                                Text(qr.label, fontWeight = FontWeight.SemiBold)
                                                Text(qr.entityType + " · " + (qr.entityId ?: organizationProfile?.id.orEmpty()), style = MaterialTheme.typography.labelSmall)
                                                Text("Scans: " + qr.scanCount, style = MaterialTheme.typography.labelSmall)
                                            }
                                        }
                                    }
                                }
                                else -> {
                                    item {
                                        Text(organizationWorkspaceSection, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                        if (organizationGenericLoading) CircularProgressIndicator()
                                        else if (organizationGenericRows.isEmpty()) Text("No records are available in this module yet.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                    items(organizationGenericRows, key = { it["id"]?.toString() ?: it.hashCode().toString() }) { record ->
                                        val primaryField = organizationGenericPrimaryField
                                        val title = record[primaryField]?.toString()?.trim('"').orEmpty().ifBlank { "SCOPE record" }
                                        val details = record.entries.filter { it.key !in setOf("id", "organization_id", primaryField) }.take(4).joinToString(" · ") { entry -> entry.key.replace('_', ' ') + ": " + entry.value.toString().trim('"') }
                                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 7.dp)) {
                                            Column(Modifier.padding(12.dp)) {
                                                Text(title, fontWeight = FontWeight.SemiBold)
                                                if (details.isNotBlank()) Text(details, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        item {
                            Text("Organization profile", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text("Organizations are created and managed inside your individual SCOPE account. There is no separate organization login.", color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(vertical = 6.dp))
                            Text(if (organizationProfile == null) "Create your organization profile" else "Edit your organization profile", style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(vertical = 8.dp))
                            OutlinedTextField(value = organizationName, onValueChange = { organizationName = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Organization name") }, singleLine = true)
                            OutlinedTextField(value = organizationCategory, onValueChange = { organizationCategory = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Category / industry") }, singleLine = true)
                            OutlinedTextField(value = organizationWebsite, onValueChange = { organizationWebsite = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Website (optional)") }, singleLine = true)
                            OutlinedTextField(value = organizationCountry, onValueChange = { organizationCountry = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Country") }, singleLine = true)
                            OutlinedTextField(value = organizationEmail, onValueChange = { organizationEmail = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Contact email") }, singleLine = true)
                            OutlinedTextField(value = organizationPhone, onValueChange = { organizationPhone = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Phone / WhatsApp") }, singleLine = true)
                            OutlinedTextField(value = organizationDescription, onValueChange = { organizationDescription = it }, modifier = Modifier.fillMaxWidth(), label = { Text("About the organization") }, minLines = 3, maxLines = 6)
                            Button(onClick = {
                                scope.launch {
                                    runCatching {
                                        ScopeRepository.saveMyOrganization(organizationName, organizationWebsite, organizationCountry, organizationEmail, organizationDescription, organizationCategory, organizationPhone)
                                        organizationProfile = ScopeRepository.loadMyOrganization()
                                        errorMessage = "Organization profile saved."
                                    }.onFailure { errorMessage = it.message }
                                }
                            }, enabled = organizationName.isNotBlank(), modifier = Modifier.fillMaxWidth().padding(top = 10.dp)) { Text("Save organization") }
                        }
                    } else if (moreSection == "SCOPE RACE") {
                        item {
                            Text("SCOPE RACE leaderboard", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text("Verified referrals and race points are shown from the official SCOPE leaderboard.", color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(vertical = 6.dp))
                        }
                        items(raceLeaderboard, key = { it.userId ?: it.displayName ?: it.raceRank.toString() }) { entry ->
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp)) {
                                Row(Modifier.fillMaxWidth().padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Column(Modifier.weight(1f)) {
                                        Text("#${entry.raceRank ?: "—"}  ${entry.displayName ?: "SCOPE member"}", fontWeight = FontWeight.SemiBold)
                                        Text("${entry.verifiedReferrals ?: 0} verified referrals", style = MaterialTheme.typography.labelSmall)
                                    }
                                    Text("${entry.racePoints ?: 0} pts", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                        item { Text("My referral activity", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 14.dp, bottom = 6.dp)) }
                        if (myReferrals.isEmpty()) { item { Text("No verified invitations have been recorded for your account yet.", color = MaterialTheme.colorScheme.onSurfaceVariant) } }
                        items(myReferrals, key = { it.id }) { referral ->
                            Card(modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp)) {
                                Column(Modifier.padding(12.dp)) {
                                    Text("Invitation code: ${referral.invitationCode}")
                                    Text(if (referral.verifiedAt != null) "Verified" else "Awaiting verification", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                }
                            }
                        }
                    } else if (moreSection == "SCOPE Live") {
                        item {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                listOf("Video", "Audio", "Live Challenges").forEach { mode ->
                                    TextButton(onClick = { liveMode = mode }) { Text(if (liveMode == mode) "• $mode" else mode) }
                                }
                            }
                            Text("SCOPE Live has separate Video, Audio and Live Challenges modes.", style = MaterialTheme.typography.bodyMedium)
                        }
                        if (liveMode == "Live Challenges") {
                            item {
                                Text("Cross-country challenge matching", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text("Choose your country and preferred opponent country. The queue pairs eligible participants when a match is available.", modifier = Modifier.padding(vertical = 6.dp))
                                OutlinedTextField(value = liveCountry, onValueChange = { liveCountry = it.uppercase().take(5) }, modifier = Modifier.fillMaxWidth(), label = { Text("Your country code (KE, TZ, UG, RW, OTHER)") }, singleLine = true)
                                OutlinedTextField(value = opponentCountry, onValueChange = { opponentCountry = it.uppercase().take(5) }, modifier = Modifier.fillMaxWidth(), label = { Text("Opponent country (ANY, KE, TZ, UG, RW, OTHER)") }, singleLine = true)
                                Button(onClick = {
                                    scope.launch {
                                        runCatching {
                                            ScopeRepository.joinLiveDuelQueue(liveCountry, opponentCountry)
                                            liveQueue = ScopeRepository.loadMyLiveDuelQueue()
                                            liveQueue?.matchedDuelId?.let { liveDuel = ScopeRepository.loadLiveDuel(it) }
                                        }.onFailure { errorMessage = it.message }
                                    }
                                }, modifier = Modifier.fillMaxWidth()) { Text("Find a challenger") }
                                if (liveQueue?.status == "waiting") Text("You are in the matchmaking queue.", color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top = 8.dp))
                                liveDuel?.let { duel ->
                                    Text(duel.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 10.dp))
                                    Text("Match status: ${duel.status}")
                                }
                                TextButton(onClick = {
                                    scope.launch {
                                        runCatching { ScopeRepository.leaveLiveDuelQueue(); liveQueue = null; liveDuel = null }
                                            .onFailure { errorMessage = it.message }
                                    }
                                }) { Text("Leave matchmaking queue") }
                            }
                        } else {
                            item {
                                Text("$liveMode Live", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text("The native Video and Audio broadcast controls will be enabled with the live-media service integration. The three modes remain separate.", modifier = Modifier.padding(top = 6.dp), color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    } else {
                        item { Text("This SCOPE module is reserved in the native navigation and will be connected to its existing platform workflows before the release build.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    }
                }
            } else if (selectedTab == 5) {
                if (FirebaseApp.getApps(context).isEmpty()) {
                    item {
                        Card(modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp)) {
                            Column(Modifier.padding(12.dp)) {
                                Text("Remote push setup pending", fontWeight = FontWeight.SemiBold)
                                Text("In-app alerts work now. Background push needs the Firebase Android configuration and server service-account secret to be added.", style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
                if (!loading && notifications.isEmpty()) {
                    item { Text("You're all caught up. New SCOPE activity will appear here.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                }
                items(notifications, key = { it.id }) { notification ->
                    Card(modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp)) {
                        Column(Modifier.padding(15.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(notification.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                if (!notification.isRead) Text("NEW", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelSmall)
                            }
                            notification.message?.let {
                                Text(it, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 6.dp))
                            }
                            Text(
                                notification.eventType.replace('_', ' ').replaceFirstChar { it.uppercase() },
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(top = 8.dp)
                            )
                            if (!notification.isRead) {
                                TextButton(onClick = {
                                    scope.launch {
                                        runCatching {
                                            ScopeRepository.markNotificationRead(notification.id)
                                            notifications = notifications.map { current -> if (current.id == notification.id) current.copy(isRead = true) else current }
                                        }.onFailure { errorMessage = it.message }
                                    }
                                }) { Text("Mark as read") }
                            }
                        }
                    }
                }
            } else if (selectedTab == 3) {
                if (selectedRecipientId == null) {
                    item { Text("Choose a member from Discover to start a private conversation.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                } else {
                    item {
                        Text("Private conversation", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(members.firstOrNull { it.id == selectedRecipientId }?.let { "@${it.username ?: it.displayName}" } ?: "SCOPE member", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        TextButton(onClick = {
                            scope.launch {
                                runCatching { conversationMuted = ScopeRepository.toggleConversationMute(selectedRecipientId!!) }
                                    .onFailure { errorMessage = it.message }
                            }
                        }) { Text(if (conversationMuted) "Unmute conversation" else "Mute conversation") }
                    }
                    val completedCallHistory = callHistory.filter { it.status.lowercase() !in setOf("ringing", "answered") }
                    if (completedCallHistory.isNotEmpty()) {
                        item {
                            Card(modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp)) {
                                Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    Text("Recent calls", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
                                    completedCallHistory.take(5).forEach { call ->
                                        val outgoing = call.callerId == currentUserId
                                        val kind = if (call.callType == "video") "Video call" else "Voice call"
                                        val status = when (call.status.lowercase()) { "missed" -> "Missed"; "declined" -> "Declined"; "answered", "ended" -> if (call.durationSeconds > 0) "${call.durationSeconds / 60}m ${call.durationSeconds % 60}s" else "Completed"; else -> call.status.replaceFirstChar { it.uppercase() } }
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                            Text((if (outgoing) "↗ " else "↙ ") + kind + " · " + status, style = MaterialTheme.typography.bodySmall)
                                            Text(call.startedAt.take(16).replace("T", " "), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                }
                            }
                        }
                    }
                    items(directMessages.filter { it.senderId == selectedRecipientId || it.recipientId == selectedRecipientId }, key = { it.id }) { message ->
                        val isMine = message.senderId == currentUserId
                        var reactions by remember(message.id) { mutableStateOf<List<ScopeMessageReaction>>(emptyList()) }
                        val reactionPickerVisible = activeReactionTarget == "direct:${message.id}"
                        LaunchedEffect(message.id) { runCatching { reactions = ScopeRepository.loadDirectMessageReactions(message.id) } }
                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 5.dp), horizontalArrangement = if (isMine) Arrangement.End else Arrangement.Start) {
                            Column(Modifier.widthIn(max = 320.dp)) {
                                Box {
                                    Card(
                                        colors = CardDefaults.cardColors(
                                            containerColor = bubbleColor(if (isMine) sentBubbleTheme else receivedBubbleTheme)
                                        ),
                                        modifier = Modifier.combinedClickable(
                                            onClick = { },
                                            onLongClick = { activeReactionTarget = "direct:${message.id}" }
                                        )
                                    ) {
                                        Column(Modifier.padding(horizontal = 13.dp, vertical = 10.dp)) {
                                            message.replyToText?.let {
                                                Text("↪ $it", style = MaterialTheme.typography.labelSmall,
                                                    color = if (isMine) Color(0xFFDCEBFF) else Color(0xFF5E6570))
                                            }
                                            Text(message.content, style = MaterialTheme.typography.bodyMedium,
                                                color = bubbleTextColor(if (isMine) sentBubbleTheme else receivedBubbleTheme))
                                            if (isMine) {
                                                val receipt = when {
                                                    message.readAt != null -> "✓✓"
                                                    message.deliveredAt != null -> "✓✓"
                                                    else -> "✓"
                                                }
                                                Text(receipt,
                                                    color = if (message.readAt != null) Color(0xFF8ED0FF) else Color(0xFFDAE2EE),
                                                    style = MaterialTheme.typography.labelSmall,
                                                    modifier = Modifier.align(Alignment.End))
                                            }
                                            TextButton(onClick = { replyingToMessage = message }) {
                                                Text("Reply", color = if (isMine) bubbleTextColor(sentBubbleTheme) else Color(0xFF1769D2))
                                            }
                                            if (messageToDelete?.id == message.id) {
                                                AlertDialog(
                                                    onDismissRequest = { messageToDelete = null },
                                                    title = { Text("Delete message?") },
                                                    text = { Text("This removes the message from the conversation.") },
                                                    confirmButton = {
                                                        TextButton(onClick = {
                                                            scope.launch {
                                                                runCatching {
                                                                    ScopeRepository.deleteDirectMessage(message.id)
                                                                    directMessages = directMessages.filterNot { it.id == message.id }
                                                                    messageToDelete = null
                                                                }.onFailure { errorMessage = it.message }
                                                            }
                                                        }) { Text("Delete") }
                                                    },
                                                    dismissButton = { TextButton(onClick = { messageToDelete = null }) { Text("Cancel") } }
                                                )
                                            }
                                        }
                                    }
                                    if (reactionPickerVisible) {
                                        Row(
                                            modifier = Modifier.padding(top = 4.dp),
                                            horizontalArrangement = Arrangement.spacedBy(7.dp)
                                        ) {
                                            listOf("👍", "❤️", "😂", "😮", "😢", "🙏").forEach { emoji ->
                                                TextButton(onClick = {
                                                    activeReactionTarget = null
                                                    scope.launch {
                                                        runCatching {
                                                            ScopeRepository.toggleDirectMessageReaction(message.id, emoji)
                                                            reactions = ScopeRepository.loadDirectMessageReactions(message.id)
                                                        }.onFailure { errorMessage = it.message }
                                                    }
                                                }) { Text(emoji) }
                                            }
                                        }
                                    }
                                }
                                Row(modifier = Modifier.offset(y = (-6).dp).padding(start = if (isMine) 0.dp else 10.dp),
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    reactions.groupBy { it.emoji }.forEach { (emoji, reactionItems) ->
                                        Surface(shape = RoundedCornerShape(20.dp), color = MaterialTheme.colorScheme.secondaryContainer) {
                                            Text("$emoji ${reactionItems.size}", modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp), style = MaterialTheme.typography.labelSmall)
                                        }
                                    }
                                }
                            }
                        }
                    }
                    item {
                        replyingToMessage?.let { quoted ->
                            Text("Replying to: ${quoted.content}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                            TextButton(onClick = { replyingToMessage = null }) { Text("Cancel reply") }
                        }
                        OutlinedTextField(value = messageDraft, onValueChange = { messageDraft = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Write a message") }, maxLines = 4)
                        Button(onClick = {
                            val body = messageDraft.trim()
                            val recipient = selectedRecipientId
                            if (body.isNotEmpty() && recipient != null) scope.launch {
                                runCatching {
                                    ScopeRepository.sendDirectMessage(recipient, body, replyingToMessage?.content)
                                    messageDraft = ""
                                    replyingToMessage = null
                                    directMessages = ScopeRepository.loadDirectMessages()
                                    unreadMessageCount = ScopeRepository.loadUnreadReceivedMessageCount()
                                }.onFailure { errorMessage = it.message }
                            }
                        }, enabled = messageDraft.isNotBlank(), modifier = Modifier.fillMaxWidth()) { Text("Send message") }
                    }
                }
            } else if (selectedTab == 4) {
                item {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Edit your profile", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        OutlinedTextField(value = profileName, onValueChange = { profileName = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Display name") }, singleLine = true)
                        OutlinedTextField(value = profileUsername, onValueChange = { profileUsername = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Username") }, singleLine = true)
                        OutlinedTextField(value = profileBio, onValueChange = { profileBio = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Bio") }, minLines = 3, maxLines = 5)
                        OutlinedTextField(value = profileLocation, onValueChange = { profileLocation = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Location") }, singleLine = true)
                        Button(onClick = {
                            scope.launch {
                                runCatching {
                                    ScopeRepository.updateOwnProfile(profileName, profileUsername, profileBio, profileLocation)
                                }.onFailure { errorMessage = it.message }
                            }
                        }, enabled = profileName.isNotBlank(), modifier = Modifier.fillMaxWidth()) {
                            Text("Save profile")
                        }
                        Button(onClick = {
                            val userId = currentUserId ?: return@Button
                            val profileUrl = "https://scope-social.hamjuma66.workers.dev/?scope_profile=" + Uri.encode(userId)
                            runCatching { profileQrBitmap = makeQrBitmap(profileUrl) }.onFailure { errorMessage = it.message }
                        }, modifier = Modifier.fillMaxWidth()) { Text("Create my profile QR code") }
                        profileQrBitmap?.let { bitmap ->
                            Image(bitmap = bitmap.asImageBitmap(), contentDescription = "SCOPE professional profile QR code", modifier = Modifier.fillMaxWidth().height(260.dp), contentScale = ContentScale.Fit)
                        }
                    }
                }
            } else {
                item { Text("Your individual SCOPE account is active.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
            }

            if (loading) item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(18.dp),
                    horizontalArrangement = Arrangement.Center
                ) { CircularProgressIndicator() }
            }
            errorMessage?.let { message ->
                item {
                    Text(
                        message,
                        color = MaterialTheme.colorScheme.error,
                        modifier = Modifier.padding(vertical = 12.dp)
                    )
                }
            }
            item { Spacer(Modifier.height(24.dp)) }
        }
    }
}
