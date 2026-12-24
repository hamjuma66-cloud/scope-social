package com.scope.social

import android.content.Context
import android.net.Uri
import io.ktor.http.ContentType
import java.util.UUID
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONArray
import org.json.JSONObject
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Columns
import io.github.jan.supabase.postgrest.query.Order
import io.github.jan.supabase.storage.storage
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.put

@Serializable
data class ScopeAiConversation(
    val id: String,
    @SerialName("user_id") val userId: String,
    val title: String,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class NewScopeAiConversation(
    val id: String,
    @SerialName("user_id") val userId: String,
    val title: String
)

@Serializable
data class ScopeAiMessage(
    val id: String,
    @SerialName("conversation_id") val conversationId: String,
    @SerialName("user_id") val userId: String,
    val role: String,
    val content: String,
    @SerialName("media_url") val mediaUrl: String? = null,
    @SerialName("media_type") val mediaType: String? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class NewScopeAiMessage(
    @SerialName("conversation_id") val conversationId: String,
    @SerialName("user_id") val userId: String,
    val role: String,
    val content: String,
    @SerialName("media_url") val mediaUrl: String? = null,
    @SerialName("media_type") val mediaType: String? = null
)

@Serializable
data class ScopeAiConversationTouch(@SerialName("updated_at") val updatedAt: String)
@Serializable
data class ScopeAiConversationUpdate(val title: String, @SerialName("updated_at") val updatedAt: String)

@Serializable
data class ScopePost(
    val id: String,
    @SerialName("user_id") val userId: String,
    val content: String? = null,
    @SerialName("image_url") val imageUrl: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("post_type") val postType: String = "post",
    @SerialName("video_url") val videoUrl: String? = null,
    val category: String? = null
)

@Serializable
data class NewScopePost(
    val id: String = UUID.randomUUID().toString(),
    @SerialName("user_id") val userId: String,
    val content: String,
    val visibility: String = "followers_only",
    @SerialName("post_type") val postType: String = "post",
    val category: String = "casual",
    @SerialName("image_url") val imageUrl: String? = null
)

@Serializable
data class ScopeCommunityMessage(
    val id: String,
    @SerialName("community_id") val communityId: String,
    @SerialName("sender_id") val senderId: String,
    val message: String,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class NewScopeCommunityMessage(
    @SerialName("community_id") val communityId: String,
    @SerialName("sender_id") val senderId: String,
    val message: String
)

@Serializable
data class ScopeCommunity(
    val id: String,
    val name: String,
    val description: String? = null,
    @SerialName("created_by") val createdBy: String
)

@Serializable
data class ScopeCommentReaction(
    val id: String,
    @SerialName("comment_id") val commentId: String,
    @SerialName("user_id") val userId: String,
    val reaction: String
)

@Serializable
data class NewScopeCommentReaction(
    @SerialName("comment_id") val commentId: String,
    @SerialName("user_id") val userId: String,
    val reaction: String
)

@Serializable
data class ScopeMessageReaction(
    val id: String,
    @SerialName("message_id") val messageId: String,
    @SerialName("user_id") val userId: String,
    val emoji: String
)

@Serializable
data class NewScopeMessageReaction(
    @SerialName("message_type") val messageType: String,
    @SerialName("message_id") val messageId: String,
    @SerialName("user_id") val userId: String,
    val emoji: String
)

@Serializable
data class NewScopeContentReport(
    @SerialName("reporter_id") val reporterId: String,
    @SerialName("target_type") val targetType: String,
    @SerialName("target_id") val targetId: String,
    val reason: String,
    val details: String? = null
)

@Serializable
data class NewSavedPost(
    @SerialName("user_id") val userId: String,
    @SerialName("post_id") val postId: String
)

@Serializable
data class ScopeReaction(val id: String)

@Serializable
data class NewScopeReaction(
    @SerialName("post_id") val postId: String,
    @SerialName("user_id") val userId: String,
    val reaction: String = "like"
)

@Serializable
data class NewScopeOpportunity(
    @SerialName("created_by") val createdBy: String,
    val title: String,
    val organization: String,
    val description: String,
    val category: String,
    @SerialName("opportunity_type") val opportunityType: String?,
    val country: String,
    val region: String?,
    val city: String?,
    @SerialName("application_url") val applicationUrl: String?,
    val deadline: String? = null
)

@Serializable
data class ScopeMobilePushToken(
    @SerialName("user_id") val userId: String,
    @SerialName("fcm_token") val fcmToken: String,
    val platform: String = "android",
    @SerialName("device_name") val deviceName: String,
    @SerialName("is_active") val isActive: Boolean = true
)

@Serializable
data class ScopeComment(
    val id: String,
    @SerialName("post_id") val postId: String,
    @SerialName("user_id") val userId: String,
    val content: String,
    @SerialName("parent_id") val parentId: String? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class NewScopeComment(
    @SerialName("post_id") val postId: String,
    @SerialName("user_id") val userId: String,
    val content: String,
    @SerialName("parent_id") val parentId: String? = null
)

@Serializable
data class NewScopeFollow(
    @SerialName("follower_id") val followerId: String,
    @SerialName("following_id") val followingId: String
)

@Serializable
data class ScopeRowId(val id: String)

@Serializable
data class ScopeUserId(@SerialName("user_id") val userId: String)

@Serializable
data class ScopeSafetyControl(
    val id: String,
    @SerialName("user_id") val userId: String,
    @SerialName("target_user_id") val targetUserId: String,
    @SerialName("control_type") val controlType: String
)

@Serializable
data class NewScopeSafetyControl(
    @SerialName("user_id") val userId: String,
    @SerialName("target_user_id") val targetUserId: String,
    @SerialName("control_type") val controlType: String
)

@Serializable
data class ScopeDirectMessage(
    val id: String,
    @SerialName("sender_id") val senderId: String,
    @SerialName("recipient_id") val recipientId: String,
    val content: String,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("delivered_at") val deliveredAt: String? = null,
    @SerialName("read_at") val readAt: String? = null,
    @SerialName("reply_to_text") val replyToText: String? = null,
    @SerialName("edited_at") val editedAt: String? = null
)

@Serializable
data class NewScopeDirectMessage(
    @SerialName("sender_id") val senderId: String,
    @SerialName("recipient_id") val recipientId: String,
    val content: String,
    @SerialName("reply_to_text") val replyToText: String? = null
)

@Serializable
data class ScopeUnreadMessage(@SerialName("read_at") val readAt: String? = null)

@Serializable
data class MessageDeliveredUpdate(@SerialName("delivered_at") val deliveredAt: String)

@Serializable
data class MessageReadUpdate(@SerialName("read_at") val readAt: String)

@Serializable
data class FollowingId(@SerialName("following_id") val followingId: String)

@Serializable
data class ScopeMember(
    val id: String,
    @SerialName("display_name") val displayName: String,
    val username: String? = null,
    val location: String? = null
)

@Serializable
data class ScopeProfile(
    val id: String,
    @SerialName("display_name") val displayName: String,
    val username: String? = null,
    val bio: String? = null,
    val location: String? = null,
    val education: String? = null,
    val occupation: String? = null,
    val interests: List<String>? = null
)

@Serializable
data class ScopeProfileUpdate(
    @SerialName("display_name") val displayName: String,
    val username: String?,
    val bio: String?,
    val location: String?
)

@Serializable
data class ScopeCommunityMembership(
    @SerialName("community_id") val communityId: String,
    @SerialName("user_id") val userId: String
)

@Serializable
data class ScopeDuelQueueRequest(
    @SerialName("p_country") val country: String,
    @SerialName("p_opponent_country") val opponentCountry: String = "ANY"
)

@Serializable
data class ScopeDuelQueueResult(
    val status: String,
    @SerialName("duel_id") val duelId: String? = null,
    @SerialName("queue_id") val queueId: String? = null
)

@Serializable
data class ScopeLiveDuelQueue(
    val id: String,
    @SerialName("user_id") val userId: String,
    val country: String,
    @SerialName("preferred_country") val preferredCountry: String,
    val status: String,
    @SerialName("matched_duel_id") val matchedDuelId: String? = null
)

@Serializable
data class ScopeLiveDuel(
    val id: String,
    val title: String,
    val status: String,
    @SerialName("host_country") val hostCountry: String,
    @SerialName("guest_country") val guestCountry: String? = null,
    @SerialName("winner_id") val winnerId: String? = null
)

@Serializable
data class ScopeUserSettings(
    @SerialName("user_id") val userId: String,
    @SerialName("profile_visibility") val profileVisibility: String? = "public",
    @SerialName("show_online_status") val showOnlineStatus: Boolean? = true,
    @SerialName("allow_profile_search") val allowProfileSearch: Boolean? = true,
    @SerialName("allow_message_requests") val allowMessageRequests: Boolean? = true,
    @SerialName("allow_tagging") val allowTagging: Boolean? = true,
    @SerialName("show_follower_list") val showFollowerList: Boolean? = true,
    @SerialName("show_following_list") val showFollowingList: Boolean? = true,
    @SerialName("allow_unknown_messages") val allowUnknownMessages: Boolean? = false,
    @SerialName("allow_unknown_comments") val allowUnknownComments: Boolean? = true,
    @SerialName("require_tag_approval") val requireTagApproval: Boolean? = true,
    @SerialName("hide_activity_from_nonfollowers") val hideActivityFromNonfollowers: Boolean? = false,
    @SerialName("filter_sensitive_content") val filterSensitiveContent: Boolean? = true,
    @SerialName("hide_violent_content") val hideViolentContent: Boolean? = true,
    @SerialName("hide_adult_content") val hideAdultContent: Boolean? = true,
    @SerialName("hide_harassment_content") val hideHarassmentContent: Boolean? = true,
    @SerialName("hide_spam_content") val hideSpamContent: Boolean? = true,
    @SerialName("allow_educational_sensitive_content") val allowEducationalSensitiveContent: Boolean? = true,
    @SerialName("preferred_ai_content") val preferredAiContent: String? = "all"
)

@Serializable
data class ScopeNotificationPreferences(
    @SerialName("user_id") val userId: String,
    @SerialName("in_app_enabled") val inAppEnabled: Boolean = true,
    @SerialName("push_enabled") val pushEnabled: Boolean = true,
    @SerialName("email_enabled") val emailEnabled: Boolean = false,
    @SerialName("message_notifications") val messageNotifications: Boolean = true,
    @SerialName("comment_notifications") val commentNotifications: Boolean = true,
    @SerialName("reply_notifications") val replyNotifications: Boolean = true,
    @SerialName("mention_notifications") val mentionNotifications: Boolean = true,
    @SerialName("reaction_notifications") val reactionNotifications: Boolean = true,
    @SerialName("opportunity_notifications") val opportunityNotifications: Boolean = true,
    @SerialName("announcement_notifications") val announcementNotifications: Boolean = true
)

@Serializable
data class ScopePushTokenActiveUpdate(@SerialName("is_active") val isActive: Boolean)
@Serializable
data class ScopeMobilePushTokenUpdate(@SerialName("device_name") val deviceName: String, @SerialName("is_active") val isActive: Boolean)

@Serializable
data class ScopeOrganizationProfile(
    val id: String,
    @SerialName("user_id") val userId: String,
    @SerialName("organization_name") val organizationName: String,
    val website: String? = null,
    val country: String? = null,
    @SerialName("contact_email") val contactEmail: String? = null,
    val description: String? = null,
    val category: String? = null,
    val phone: String? = null,
    @SerialName("logo_url") val logoUrl: String? = null
)

@Serializable
data class NewScopeOrganizationProfile(
    @SerialName("user_id") val userId: String,
    @SerialName("organization_name") val organizationName: String,
    val website: String? = null,
    val country: String? = null,
    @SerialName("contact_email") val contactEmail: String? = null,
    val description: String? = null,
    val category: String? = null,
    val phone: String? = null,
    @SerialName("logo_url") val logoUrl: String? = null
)

@Serializable
data class NewScopeOrganizationDepartment(
    @SerialName("organization_id") val organizationId: String,
    @SerialName("department_name") val departmentName: String,
    val description: String?,
    @SerialName("created_by") val createdBy: String,
    @SerialName("is_active") val isActive: Boolean = true
)

@Serializable
data class NewScopeOrganizationProject(
    @SerialName("organization_id") val organizationId: String,
    @SerialName("created_by") val createdBy: String,
    @SerialName("project_name") val projectName: String,
    val description: String?,
    @SerialName("project_type") val projectType: String,
    val visibility: String = "private",
    val status: String = "planning",
    @SerialName("progress_percentage") val progressPercentage: Int = 0
)

@Serializable
data class NewScopeOrganizationEvent(
    @SerialName("organization_id") val organizationId: String,
    @SerialName("created_by") val createdBy: String,
    val title: String,
    val description: String?,
    @SerialName("event_type") val eventType: String,
    val location: String?,
    @SerialName("is_online") val isOnline: Boolean = false,
    @SerialName("starts_at") val startsAt: String,
    @SerialName("registration_required") val registrationRequired: Boolean = false,
    val visibility: String = "members",
    val status: String = "published"
)

@Serializable
data class ScopeOrganizationQrCode(
    @SerialName("qr_token") val qrToken: String,
    @SerialName("organization_id") val organizationId: String,
    @SerialName("entity_type") val entityType: String,
    @SerialName("entity_id") val entityId: String? = null,
    val label: String,
    @SerialName("scan_count") val scanCount: Long = 0,
    @SerialName("last_scanned_at") val lastScannedAt: String? = null,
    @SerialName("is_active") val isActive: Boolean = true,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class ScopeOrganizationDepartment(
    val id: String,
    @SerialName("organization_id") val organizationId: String,
    @SerialName("department_name") val departmentName: String,
    val description: String? = null,
    @SerialName("is_active") val isActive: Boolean = true
)

@Serializable
data class ScopeOrganizationProject(
    val id: String,
    @SerialName("organization_id") val organizationId: String,
    @SerialName("project_name") val projectName: String,
    val description: String? = null,
    @SerialName("project_type") val projectType: String,
    val status: String,
    @SerialName("progress_percentage") val progressPercentage: Int = 0
)

@Serializable
data class ScopeOrganizationEvent(
    val id: String,
    @SerialName("organization_id") val organizationId: String,
    val title: String,
    val description: String? = null,
    @SerialName("event_type") val eventType: String,
    val location: String? = null,
    @SerialName("starts_at") val startsAt: String,
    val status: String
)

@Serializable
data class ScopeOrganizationStaff(
    val id: String,
    @SerialName("organization_id") val organizationId: String,
    @SerialName("user_id") val userId: String,
    @SerialName("job_title") val jobTitle: String? = null,
    @SerialName("staff_role") val staffRole: String,
    @SerialName("employment_status") val employmentStatus: String
)

@Serializable
data class NewScopeOrganizationQrCode(
    @SerialName("qr_token") val qrToken: String,
    @SerialName("organization_id") val organizationId: String,
    @SerialName("entity_type") val entityType: String,
    @SerialName("entity_id") val entityId: String?,
    val label: String,
    @SerialName("created_by") val createdBy: String
)

data class ScopeMusicSearchResult(
    val providerTrackId: String, val title: String, val artist: String?, val album: String?,
    val artworkUrl: String?, val previewUrl: String?, val trackUrl: String, val durationSeconds: Int?
)

@Serializable
data class ScopeMusicTrack(
    val id: String, val title: String, val artist: String? = null, val album: String? = null,
    @SerialName("artwork_url") val artworkUrl: String? = null,
    @SerialName("preview_url") val previewUrl: String? = null,
    @SerialName("track_url") val trackUrl: String,
    @SerialName("duration_seconds") val durationSeconds: Int? = null
)

@Serializable
data class ScopeSavedMusicTrack(@SerialName("track_id") val trackId: String)
@Serializable
data class ScopePostMusicItem(@SerialName("post_id") val postId: String, val track: ScopeMusicTrack?)

@Serializable
data class NewScopeSavedMusicTrack(@SerialName("user_id") val userId: String, @SerialName("track_id") val trackId: String)

@Serializable
data class NewScopePostMusic(
    @SerialName("post_id") val postId: String,
    @SerialName("user_id") val userId: String,
    @SerialName("track_id") val trackId: String
)

@Serializable
data class ScopeMarketProduct(
    val id: String,
    @SerialName("seller_id") val sellerId: String,
    @SerialName("product_name") val productName: String,
    val description: String? = null,
    val category: String? = null,
    val price: Double? = null,
    val currency: String? = "KES",
    @SerialName("product_condition") val productCondition: String? = null,
    val location: String? = null,
    @SerialName("contact_method") val contactMethod: String? = null,
    @SerialName("contact_details") val contactDetails: String? = null,
    @SerialName("listing_status") val listingStatus: String? = null
)

@Serializable
data class NewScopeMarketProduct(
    @SerialName("seller_id") val sellerId: String,
    @SerialName("product_name") val productName: String,
    val description: String?,
    val category: String?,
    val price: Double?,
    val currency: String,
    @SerialName("product_condition") val productCondition: String,
    val location: String?,
    @SerialName("contact_method") val contactMethod: String,
    @SerialName("contact_details") val contactDetails: String?,
    @SerialName("listing_status") val listingStatus: String = "active"
)

@Serializable
data class NewScopeMarketInteraction(
    @SerialName("user_id") val userId: String,
    @SerialName("product_id") val productId: String,
    @SerialName("interaction_type") val interactionType: String
)

@Serializable
data class NewScopeMarketPurchase(
    @SerialName("buyer_id") val buyerId: String,
    @SerialName("product_id") val productId: String,
    @SerialName("seller_id") val sellerId: String,
    @SerialName("order_reference") val orderReference: String,
    val quantity: Int,
    @SerialName("unit_price") val unitPrice: Double,
    @SerialName("total_amount") val totalAmount: Double,
    val currency: String,
    @SerialName("purchase_status") val purchaseStatus: String = "pending",
    @SerialName("payment_status") val paymentStatus: String = "unconfirmed",
    @SerialName("purchase_verified") val purchaseVerified: Boolean = false
)

@Serializable
data class ScopeMarketPurchase(
    val id: String,
    @SerialName("buyer_id") val buyerId: String? = null,
    @SerialName("product_id") val productId: String? = null,
    @SerialName("seller_id") val sellerId: String? = null,
    @SerialName("order_reference") val orderReference: String? = null,
    val quantity: Int = 1,
    @SerialName("unit_price") val unitPrice: Double = 0.0,
    @SerialName("total_amount") val totalAmount: Double = 0.0,
    val currency: String = "KES",
    @SerialName("purchase_status") val purchaseStatus: String = "pending",
    @SerialName("payment_status") val paymentStatus: String = "unconfirmed",
    @SerialName("purchased_at") val purchasedAt: String? = null
)

@Serializable
data class ScopeRaceEntry(
    @SerialName("user_id") val userId: String? = null,
    @SerialName("display_name") val displayName: String? = null,
    @SerialName("verified_referrals") val verifiedReferrals: Int? = null,
    @SerialName("race_points") val racePoints: Int? = null,
    @SerialName("race_rank") val raceRank: Long? = null
)

@Serializable
data class ScopeReferral(
    val id: String,
    @SerialName("inviter_id") val inviterId: String,
    @SerialName("referred_user_id") val referredUserId: String,
    @SerialName("invitation_code") val invitationCode: String,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("verified_at") val verifiedAt: String? = null
)

@Serializable
data class ScopeCreatorMode(
    @SerialName("user_id") val userId: String,
    @SerialName("creator_mode_enabled") val enabled: Boolean = false,
    @SerialName("activation_threshold") val activationThreshold: Int = 500,
    @SerialName("last_verified_follower_count") val followerCount: Int = 0
)

@Serializable
data class ScopeCreatorEligibility(
    @SerialName("user_id") val userId: String,
    @SerialName("follower_count") val followerCount: Int = 0,
    @SerialName("required_followers") val monetizationThreshold: Int = 5000,
    @SerialName("monetization_eligible") val monetizationEligible: Boolean = false
)

@Serializable
data class ScopeCreatorDraft(
    val id: String,
    val title: String? = null,
    val content: String,
    @SerialName("content_type") val contentType: String = "post",
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class NewScopeCreatorDraft(
    @SerialName("user_id") val userId: String,
    val title: String?,
    val content: String,
    @SerialName("content_type") val contentType: String = "post"
)

@Serializable
data class ScopeMarkNotificationRead(
    @SerialName("notification_id") val notificationId: String
)

@Serializable
data class ScopeCallLog(
    val id: String,
    @SerialName("caller_id") val callerId: String,
    @SerialName("recipient_id") val recipientId: String,
    @SerialName("call_type") val callType: String,
    val status: String,
    @SerialName("started_at") val startedAt: String,
    @SerialName("duration_seconds") val durationSeconds: Int = 0
)

@Serializable
data class ScopeActivityNotification(
    val id: String,
    val title: String,
    val message: String? = null,
    @SerialName("event_type") val eventType: String,
    @SerialName("is_read") val isRead: Boolean = false,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class ScopeSavedOpportunity(@SerialName("opportunity_id") val opportunityId: String)

@Serializable
data class NewScopeSavedOpportunity(
    @SerialName("user_id") val userId: String,
    @SerialName("opportunity_id") val opportunityId: String
)

@Serializable
data class ScopeOpportunity(
    val id: String,
    val title: String,
    val organization: String,
    val description: String,
    val category: String,
    @SerialName("opportunity_type") val opportunityType: String? = null,
    val country: String,
    val region: String? = null,
    val city: String? = null,
    @SerialName("application_url") val applicationUrl: String? = null,
    @SerialName("is_verified") val isVerified: Boolean = false,
    val deadline: String? = null
)

object ScopeRepository {
    suspend fun uploadPostImage(context: Context, uri: Uri): String {
        val userId = currentUserId() ?: error("Please sign in again.")
        val mimeType = context.contentResolver.getType(uri) ?: "image/jpeg"
        require(mimeType in listOf("image/jpeg", "image/png", "image/webp", "image/gif")) { "Choose a JPG, PNG, WebP or GIF image." }
        val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
            ?: error("Unable to read the selected image.")
        require(bytes.size <= 25 * 1024 * 1024) { "The selected image exceeds SCOPE's 25 MB upload limit." }
        val extension = when (mimeType) { "image/png" -> "png"; "image/webp" -> "webp"; "image/gif" -> "gif"; else -> "jpg" }
        val path = "$userId/posts/${UUID.randomUUID()}.$extension"
        val bucket = ScopeBackend.client.storage.from("scope-media")
        bucket.upload(path, bytes) { contentType = ContentType.parse(mimeType) }
        return bucket.publicUrl(path)
    }
    suspend fun loadFeed(): List<ScopePost> =
        ScopeBackend.client.from("posts").select(
            columns = Columns.list(
                "id", "user_id", "content", "image_url", "created_at",
                "post_type", "video_url", "category"
            )
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 40)
        }.decodeList()

    suspend fun publishPost(content: String, imageUrl: String? = null): String {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Your session has expired. Please sign in again.")
        val postId = UUID.randomUUID().toString()
        ScopeBackend.client.from("posts").insert(NewScopePost(id = postId, userId = userId, content = content.trim(), postType = if (imageUrl != null) "image" else "post", imageUrl = imageUrl))
        return postId
    }

    suspend fun loadCommunityMessages(communityId: String): List<ScopeCommunityMessage> =
        ScopeBackend.client.from("community_messages").select(
            columns = Columns.list("id", "community_id", "sender_id", "message", "created_at")
        ) {
            filter { eq("community_id", communityId) }
            order(column = "created_at", order = Order.ASCENDING)
            limit(count = 200)
        }.decodeList()

    suspend fun sendCommunityMessage(communityId: String, message: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("community_messages").insert(
            NewScopeCommunityMessage(communityId, userId, message.trim())
        )
    }

    suspend fun publishOpportunity(
        title: String, organization: String, description: String, category: String,
        opportunityType: String, country: String, region: String, city: String, applicationUrl: String
    ) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("opportunities").insert(
            NewScopeOpportunity(userId, title.trim(), organization.trim(), description.trim(), category.trim(),
                opportunityType.trim().ifBlank { null }, country.trim(), region.trim().ifBlank { null },
                city.trim().ifBlank { null }, applicationUrl.trim().ifBlank { null })
        )
    }
    suspend fun loadCommunities(): List<ScopeCommunity> =
        ScopeBackend.client.from("communities").select(
            columns = Columns.list("id", "name", "description", "created_by")
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 60)
        }.decodeList()

    suspend fun savePushToken(token: String, deviceName: String) {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id ?: return
        val pushEnabled = loadNotificationPreferences()?.pushEnabled ?: true
        val existing = ScopeBackend.client.from("scope_mobile_push_tokens").select(columns = Columns.list("id")) {
            filter { eq("fcm_token", token) }
            limit(count = 1)
        }.decodeList<ScopeRowId>().firstOrNull()
        if (existing == null) {
            ScopeBackend.client.from("scope_mobile_push_tokens").insert(
                ScopeMobilePushToken(userId, token, deviceName = deviceName, isActive = pushEnabled)
            )
        } else {
            ScopeBackend.client.from("scope_mobile_push_tokens").update(
                ScopeMobilePushTokenUpdate(deviceName, pushEnabled)
            ) { filter { eq("fcm_token", token) } }
        }
    }

    suspend fun reportPost(postId: String, reason: String, details: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("content_reports").insert(
            NewScopeContentReport(userId, "post", postId, reason, details.trim().ifBlank { null })
        )
    }
    suspend fun savePost(postId: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("saved_posts").select(
            columns = Columns.list("id")
        ) {
            filter { eq("user_id", userId) }
            filter { eq("post_id", postId) }
            limit(count = 1)
        }.decodeList<ScopeRowId>().firstOrNull()
        if (existing == null) {
            ScopeBackend.client.from("saved_posts").insert(NewSavedPost(userId, postId))
        }
    }
    suspend fun loadCommentReactions(commentId: String): List<ScopeCommentReaction> =
        ScopeBackend.client.from("comment_reactions").select(
            columns = Columns.list("id", "comment_id", "user_id", "reaction")
        ) { filter { eq("comment_id", commentId) } }.decodeList()

    suspend fun toggleCommentReaction(commentId: String, reaction: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("comment_reactions").select(
            columns = Columns.list("id", "comment_id", "user_id", "reaction")
        ) {
            filter { eq("comment_id", commentId) }; filter { eq("user_id", userId) }; filter { eq("reaction", reaction) }; limit(count = 1)
        }.decodeList<ScopeCommentReaction>().firstOrNull()
        if (existing != null) {
            ScopeBackend.client.from("comment_reactions").delete {
                filter { eq("comment_id", commentId) }; filter { eq("user_id", userId) }; filter { eq("reaction", reaction) }
            }
        } else {
            ScopeBackend.client.from("comment_reactions").insert(NewScopeCommentReaction(commentId, userId, reaction))
        }
    }

    suspend fun loadCommunityMessageReactions(messageId: String): List<ScopeMessageReaction> =
        ScopeBackend.client.from("scope_message_reactions").select(
            columns = Columns.list("id", "message_id", "user_id", "emoji")
        ) { filter { eq("message_type", "community") }; filter { eq("message_id", messageId) } }.decodeList()

    suspend fun toggleCommunityMessageReaction(messageId: String, emoji: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("scope_message_reactions").select(
            columns = Columns.list("id", "message_id", "user_id", "emoji")
        ) {
            filter { eq("message_type", "community") }; filter { eq("message_id", messageId) }; filter { eq("user_id", userId) }; filter { eq("emoji", emoji) }; limit(count = 1)
        }.decodeList<ScopeMessageReaction>().firstOrNull()
        if (existing != null) {
            ScopeBackend.client.from("scope_message_reactions").delete {
                filter { eq("message_type", "community") }; filter { eq("message_id", messageId) }; filter { eq("user_id", userId) }; filter { eq("emoji", emoji) }
            }
        } else {
            ScopeBackend.client.from("scope_message_reactions").insert(
                NewScopeMessageReaction("community", messageId, userId, emoji)
            )
        }
    }

    suspend fun loadDirectMessageReactions(messageId: String): List<ScopeMessageReaction> =
        ScopeBackend.client.from("scope_message_reactions").select(
            columns = Columns.list("id", "message_id", "user_id", "emoji")
        ) { filter { eq("message_type", "direct") }; filter { eq("message_id", messageId) } }.decodeList()

    suspend fun toggleDirectMessageReaction(messageId: String, emoji: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("scope_message_reactions").select(
            columns = Columns.list("id", "message_id", "user_id", "emoji")
        ) {
            filter { eq("message_type", "direct") }; filter { eq("message_id", messageId) }; filter { eq("user_id", userId) }; filter { eq("emoji", emoji) }; limit(count = 1)
        }.decodeList<ScopeMessageReaction>().firstOrNull()
        if (existing != null) {
            ScopeBackend.client.from("scope_message_reactions").delete {
                filter { eq("message_type", "direct") }; filter { eq("message_id", messageId) }; filter { eq("user_id", userId) }; filter { eq("emoji", emoji) }
            }
        } else {
            ScopeBackend.client.from("scope_message_reactions").insert(
                NewScopeMessageReaction("direct", messageId, userId, emoji)
            )
        }
    }

    suspend fun loadComments(postId: String): List<ScopeComment> =
        ScopeBackend.client.from("post_comments").select(
            columns = Columns.list("id", "post_id", "user_id", "content", "parent_id", "created_at")
        ) {
            filter { eq("post_id", postId) }
            order(column = "created_at", order = Order.ASCENDING)
            limit(count = 100)
        }.decodeList()

    suspend fun addComment(postId: String, content: String, parentId: String? = null) {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Please sign in again.")
        ScopeBackend.client.from("post_comments").insert(
            NewScopeComment(postId, userId, content.trim(), parentId)
        )
    }

    suspend fun reactToPost(postId: String, reaction: String = "like") {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("post_reactions").select(
            columns = Columns.list("id")
        ) {
            filter { eq("post_id", postId) }
            filter { eq("user_id", userId) }
            limit(count = 1)
        }.decodeList<ScopeReaction>().firstOrNull()
        if (existing != null) {
            ScopeBackend.client.from("post_reactions").delete {
                filter { eq("post_id", postId) }
                filter { eq("user_id", userId) }
            }
        } else {
            ScopeBackend.client.from("post_reactions").insert(
                NewScopeReaction(postId, userId, reaction)
            )
        }
    }

    suspend fun deleteDirectMessage(messageId: String) {
        ScopeBackend.client.from("direct_messages").delete { filter { eq("id", messageId) } }
    }

    suspend fun isConversationMuted(targetUserId: String): Boolean {
        val userId = currentUserId() ?: return false
        return ScopeBackend.client.from("scope_user_safety_controls").select(
            columns = Columns.list("id", "user_id", "target_user_id", "control_type")
        ) {
            filter { eq("user_id", userId) }; filter { eq("target_user_id", targetUserId) }; filter { eq("control_type", "mute") }; limit(count = 1)
        }.decodeList<ScopeSafetyControl>().isNotEmpty()
    }

    suspend fun toggleConversationMute(targetUserId: String): Boolean {
        val userId = currentUserId() ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("scope_user_safety_controls").select(
            columns = Columns.list("id", "user_id", "target_user_id", "control_type")
        ) {
            filter { eq("user_id", userId) }; filter { eq("target_user_id", targetUserId) }; filter { eq("control_type", "mute") }; limit(count = 1)
        }.decodeList<ScopeSafetyControl>().firstOrNull()
        if (existing != null) {
            ScopeBackend.client.from("scope_user_safety_controls").delete { filter { eq("id", existing.id) } }
            return false
        }
        ScopeBackend.client.from("scope_user_safety_controls").insert(NewScopeSafetyControl(userId, targetUserId, "mute"))
        return true
    }
    suspend fun sendDirectMessage(recipientId: String, content: String, replyToText: String? = null) {
        val senderId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Please sign in again.")
        require(senderId != recipientId) { "You cannot message your own account." }
        ScopeBackend.client.from("direct_messages").insert(
            NewScopeDirectMessage(senderId, recipientId, content.trim(), replyToText)
        )
    }

    suspend fun currentUserId(): String? = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id

    suspend fun markAllReceivedMessagesDelivered() {
        val userId = currentUserId() ?: return
        ScopeBackend.client.from("direct_messages").update(MessageDeliveredUpdate(java.time.Instant.now().toString())) {
            filter { eq("recipient_id", userId) }
        }
    }
    suspend fun markConversationDelivered(senderId: String) {
        val userId = currentUserId() ?: return
        ScopeBackend.client.from("direct_messages").update(MessageDeliveredUpdate(java.time.Instant.now().toString())) {
            filter { eq("sender_id", senderId) }
            filter { eq("recipient_id", userId) }
        }
    }

    suspend fun markConversationRead(senderId: String) {
        val userId = currentUserId() ?: return
        ScopeBackend.client.from("direct_messages").update(MessageReadUpdate(java.time.Instant.now().toString())) {
            filter { eq("sender_id", senderId) }
            filter { eq("recipient_id", userId) }
        }
    }
    suspend fun loadUnreadReceivedMessageCount(): Int {
        val userId = currentUserId() ?: return 0
        return ScopeBackend.client.from("direct_messages").select(
            columns = Columns.list("read_at")
        ) {
            filter { eq("recipient_id", userId) }
            limit(count = 500)
        }.decodeList<ScopeUnreadMessage>().count { it.readAt == null }
    }

    suspend fun loadDirectMessages(): List<ScopeDirectMessage> {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Please sign in again.")
        val sent = ScopeBackend.client.from("direct_messages").select(
            columns = Columns.list("id", "sender_id", "recipient_id", "content", "created_at", "delivered_at", "read_at", "reply_to_text", "edited_at")
        ) {
            filter { eq("sender_id", userId) }
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 100)
        }.decodeList<ScopeDirectMessage>()
        val received = ScopeBackend.client.from("direct_messages").select(
            columns = Columns.list("id", "sender_id", "recipient_id", "content", "created_at", "delivered_at", "read_at", "reply_to_text", "edited_at")
        ) {
            filter { eq("recipient_id", userId) }
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 100)
        }.decodeList<ScopeDirectMessage>()
        return (sent + received).distinctBy { it.id }.sortedBy { it.createdAt }
    }

    suspend fun loadFollowingIds(): Set<String> {
        val userId = currentUserId() ?: return emptySet()
        return ScopeBackend.client.from("follows").select(
            columns = Columns.list("following_id")
        ) { filter { eq("follower_id", userId) }; limit(count = 500) }.decodeList<FollowingId>().map { it.followingId }.toSet()
    }

    suspend fun toggleFollow(targetUserId: String): Boolean {
        val userId = currentUserId() ?: error("Please sign in again.")
        require(userId != targetUserId) { "You cannot follow your own account." }
        val existing = ScopeBackend.client.from("follows").select(
            columns = Columns.list("id")
        ) { filter { eq("follower_id", userId) }; filter { eq("following_id", targetUserId) }; limit(count = 1) }.decodeList<ScopeRowId>().firstOrNull()
        if (existing != null) {
            ScopeBackend.client.from("follows").delete { filter { eq("follower_id", userId) }; filter { eq("following_id", targetUserId) } }
            return false
        }
        ScopeBackend.client.from("follows").insert(NewScopeFollow(userId, targetUserId))
        return true
    }

    suspend fun loadMembers(): List<ScopeMember> =
        ScopeBackend.client.from("profiles").select(
            columns = Columns.list("id", "display_name", "username", "location")
        ) {
            order(column = "display_name", order = Order.ASCENDING)
            limit(count = 80)
        }.decodeList()

    suspend fun loadOwnProfile(): ScopeProfile? {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: return null
        return ScopeBackend.client.from("profiles").select(
            columns = Columns.list("id", "display_name", "username", "bio", "location", "education", "occupation", "interests")
        ) {
            filter { eq("id", userId) }
            limit(count = 1)
        }.decodeList<ScopeProfile>().firstOrNull()
    }

    suspend fun updateOwnProfile(displayName: String, username: String, bio: String, location: String) {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Please sign in again.")
        ScopeBackend.client.from("profiles").update(
            ScopeProfileUpdate(
                displayName.trim(),
                username.trim().ifBlank { null },
                bio.trim().ifBlank { null },
                location.trim().ifBlank { null }
            )
        ) {
            filter { eq("id", userId) }
        }
    }

    suspend fun joinCommunity(communityId: String) {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("community_members").select(
            columns = Columns.list("id")
        ) {
            filter { eq("community_id", communityId) }
            filter { eq("user_id", userId) }
            limit(count = 1)
        }.decodeList<ScopeRowId>().firstOrNull()
        if (existing == null) {
            ScopeBackend.client.from("community_members").insert(
                ScopeCommunityMembership(communityId, userId)
            )
        }
    }

    suspend fun joinLiveDuelQueue(country: String, opponentCountry: String): ScopeDuelQueueResult = withContext(Dispatchers.IO) {
        val accessToken = ScopeBackend.client.auth.currentSessionOrNull()?.accessToken ?: error("Please sign in again.")
        val endpoint = BuildConfig.SUPABASE_URL.trimEnd('/') + "/rest/v1/rpc/scope_join_live_duel_queue"
        val connection = (URL(endpoint).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"; connectTimeout = 20000; readTimeout = 30000; doOutput = true
            setRequestProperty("apikey", BuildConfig.SUPABASE_PUBLISHABLE_KEY)
            setRequestProperty("Authorization", "Bearer " + accessToken)
            setRequestProperty("Content-Type", "application/json")
        }
        try {
            val body = JSONObject().put("p_country", country).put("p_opponent_country", opponentCountry).toString()
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val statusCode = connection.responseCode
            val stream = if (statusCode in 200..299) connection.inputStream else connection.errorStream
            val responseText = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (statusCode !in 200..299) throw IllegalStateException("Unable to join SCOPE Live: " + responseText.take(250))
            val response = JSONObject(responseText)
            ScopeDuelQueueResult(response.optString("status"), response.optString("duel_id").takeIf { it.isNotBlank() }, response.optString("queue_id").takeIf { it.isNotBlank() })
        } finally { connection.disconnect() }
    }

    suspend fun leaveLiveDuelQueue() {
        ScopeBackend.client.postgrest.rpc("scope_leave_live_duel_queue")
    }

    suspend fun loadMyLiveDuelQueue(): ScopeLiveDuelQueue? {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id ?: return null
        return ScopeBackend.client.from("scope_live_duel_queue").select(
            columns = Columns.list("id", "user_id", "country", "preferred_country", "status", "matched_duel_id")
        ) {
            filter { eq("user_id", userId) }
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 1)
        }.decodeList<ScopeLiveDuelQueue>().firstOrNull()
    }

    suspend fun loadLiveDuel(duelId: String): ScopeLiveDuel? =
        ScopeBackend.client.from("scope_live_duels").select(
            columns = Columns.list("id", "title", "status", "host_country", "guest_country", "winner_id")
        ) { filter { eq("id", duelId) }; limit(count = 1) }.decodeList<ScopeLiveDuel>().firstOrNull()

    suspend fun loadUserSettings(): ScopeUserSettings? {
        val userId = currentUserId() ?: return null
        return ScopeBackend.client.from("scope_user_settings").select(
            columns = Columns.list("user_id", "profile_visibility", "show_online_status", "allow_profile_search", "allow_message_requests", "allow_tagging", "show_follower_list", "show_following_list", "allow_unknown_messages", "allow_unknown_comments", "require_tag_approval", "hide_activity_from_nonfollowers", "filter_sensitive_content", "hide_violent_content", "hide_adult_content", "hide_harassment_content", "hide_spam_content", "allow_educational_sensitive_content", "preferred_ai_content")
        ) { filter { eq("user_id", userId) }; limit(count = 1) }.decodeList<ScopeUserSettings>().firstOrNull()
            ?: ScopeUserSettings(userId)
    }

    suspend fun saveUserSettings(settings: ScopeUserSettings) {
        val existing = ScopeBackend.client.from("scope_user_settings").select(columns = Columns.list("user_id")) {
            filter { eq("user_id", settings.userId) }
            limit(count = 1)
        }.decodeList<ScopeUserId>().firstOrNull()
        if (existing == null) ScopeBackend.client.from("scope_user_settings").insert(settings)
        else ScopeBackend.client.from("scope_user_settings").update(settings) { filter { eq("user_id", settings.userId) } }
    }
    suspend fun loadNotificationPreferences(): ScopeNotificationPreferences? {
        val userId = currentUserId() ?: return null
        return ScopeBackend.client.from("scope_notification_preferences").select(
            columns = Columns.list("user_id", "in_app_enabled", "push_enabled", "email_enabled", "message_notifications", "comment_notifications", "reply_notifications", "mention_notifications", "reaction_notifications", "opportunity_notifications", "announcement_notifications")
        ) { filter { eq("user_id", userId) }; limit(count = 1) }.decodeList<ScopeNotificationPreferences>().firstOrNull()
            ?: ScopeNotificationPreferences(userId)
    }

    suspend fun removePushTokensOnSignOut() {
        val userId = currentUserId() ?: return
        ScopeBackend.client.from("scope_mobile_push_tokens").delete {
            filter { eq("user_id", userId) }
        }
    }
    suspend fun saveNotificationPreferences(preferences: ScopeNotificationPreferences) {
        val existing = ScopeBackend.client.from("scope_notification_preferences").select(columns = Columns.list("user_id")) {
            filter { eq("user_id", preferences.userId) }
            limit(count = 1)
        }.decodeList<ScopeUserId>().firstOrNull()
        if (existing == null) ScopeBackend.client.from("scope_notification_preferences").insert(preferences)
        else ScopeBackend.client.from("scope_notification_preferences").update(preferences) { filter { eq("user_id", preferences.userId) } }
        ScopeBackend.client.from("scope_mobile_push_tokens").update(
            ScopePushTokenActiveUpdate(preferences.pushEnabled)
        ) { filter { eq("user_id", preferences.userId) } }
    }

    suspend fun loadMyOrganization(): ScopeOrganizationProfile? {
        val userId = currentUserId() ?: return null
        return ScopeBackend.client.from("scope_organization_profiles").select(
            columns = Columns.list("id", "user_id", "organization_name", "website", "country", "contact_email", "description", "category", "phone", "logo_url")
        ) { filter { eq("user_id", userId) }; limit(count = 1) }.decodeList<ScopeOrganizationProfile>().firstOrNull()
    }

    suspend fun createOrganizationDepartment(organizationId: String, name: String, description: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_organization_departments").insert(NewScopeOrganizationDepartment(organizationId, name.trim(), description.trim().ifBlank { null }, userId))
    }

    suspend fun createOrganizationProject(organizationId: String, name: String, description: String, type: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_organization_projects").insert(NewScopeOrganizationProject(organizationId, userId, name.trim(), description.trim().ifBlank { null }, type.trim().ifBlank { "Other" }))
    }

    suspend fun createOrganizationEvent(organizationId: String, title: String, description: String, startsAt: String, location: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_organization_events").insert(NewScopeOrganizationEvent(organizationId, userId, title.trim(), description.trim().ifBlank { null }, "General", location.trim().ifBlank { null }, false, startsAt.trim()))
    }
    // QR tokens are stored in Supabase so public scans can be counted without exposing workspace records.
    suspend fun createOrganizationQrCode(organizationId: String, entityType: String, entityId: String, label: String): String {
        val userId = currentUserId() ?: error("Please sign in again.")
        val token = UUID.randomUUID().toString()
        ScopeBackend.client.from("scope_organization_qr_codes").insert(
            NewScopeOrganizationQrCode(token, organizationId, entityType, entityId.ifBlank { null }, label.trim().ifBlank { entityType }, userId)
        )
        return token
    }

    suspend fun loadOrganizationQrCodes(organizationId: String): List<ScopeOrganizationQrCode> =
        ScopeBackend.client.from("scope_organization_qr_codes").select(
            columns = Columns.list("qr_token", "organization_id", "entity_type", "entity_id", "label", "scan_count", "last_scanned_at", "is_active", "created_at")
        ) { filter { eq("organization_id", organizationId) }; order(column = "created_at", order = Order.DESCENDING); limit(count = 100) }.decodeList()
    suspend fun loadOrganizationApplications(organizationId: String): List<JsonObject> {
        val opportunities = ScopeBackend.client.from("scope_organization_opportunities").select(columns = Columns.list("id")) {
            filter { eq("organization_id", organizationId) }; limit(count = 100)
        }.decodeList<JsonObject>()
        val results = mutableListOf<JsonObject>()
        opportunities.take(30).forEach { opportunity ->
            val opportunityId = opportunity["id"]?.toString()?.trim('"') ?: return@forEach
            val rows = ScopeBackend.client.from("scope_organization_applications").select(
                columns = Columns.list("id", "opportunity_id", "applicant_id", "cover_message", "status", "submitted_at")
            ) { filter { eq("opportunity_id", opportunityId) }; limit(count = 50) }.decodeList<JsonObject>()
            results.addAll(rows)
        }
        return results.sortedByDescending { it["submitted_at"]?.toString().orEmpty() }.take(100)
    }

    suspend fun loadOrganizationPartnerships(organizationId: String): List<JsonObject> {
        val columns = Columns.list("id", "requesting_organization_id", "receiving_organization_id", "partnership_title", "description", "partnership_type", "status", "response_message", "created_at")
        val outgoing = ScopeBackend.client.from("scope_organization_partnerships").select(columns = columns) {
            filter { eq("requesting_organization_id", organizationId) }; limit(count = 100)
        }.decodeList<JsonObject>()
        val incoming = ScopeBackend.client.from("scope_organization_partnerships").select(columns = columns) {
            filter { eq("receiving_organization_id", organizationId) }; limit(count = 100)
        }.decodeList<JsonObject>()
        return (outgoing + incoming).distinctBy { it["id"]?.toString() }
    }
    suspend fun loadOrganizationModuleRecords(organizationId: String, table: String, columns: List<String>): List<JsonObject> =
        ScopeBackend.client.from(table).select(columns = Columns.list(*columns.toTypedArray())) {
            filter { eq("organization_id", organizationId) }
            limit(count = 100)
        }.decodeList<JsonObject>()
    suspend fun loadOrganizationDepartments(organizationId: String): List<ScopeOrganizationDepartment> =
        ScopeBackend.client.from("scope_organization_departments").select(
            columns = Columns.list("id", "organization_id", "department_name", "description", "is_active")
        ) { filter { eq("organization_id", organizationId) }; order(column = "department_name", order = Order.ASCENDING) }.decodeList()

    suspend fun loadOrganizationProjects(organizationId: String): List<ScopeOrganizationProject> =
        ScopeBackend.client.from("scope_organization_projects").select(
            columns = Columns.list("id", "organization_id", "project_name", "description", "project_type", "status", "progress_percentage")
        ) { filter { eq("organization_id", organizationId) }; order(column = "created_at", order = Order.DESCENDING) }.decodeList()

    suspend fun loadOrganizationEvents(organizationId: String): List<ScopeOrganizationEvent> =
        ScopeBackend.client.from("scope_organization_events").select(
            columns = Columns.list("id", "organization_id", "title", "description", "event_type", "location", "starts_at", "status")
        ) { filter { eq("organization_id", organizationId) }; order(column = "starts_at", order = Order.ASCENDING) }.decodeList()

    suspend fun loadOrganizationStaff(organizationId: String): List<ScopeOrganizationStaff> =
        ScopeBackend.client.from("scope_organization_staff").select(
            columns = Columns.list("id", "organization_id", "user_id", "job_title", "staff_role", "employment_status")
        ) { filter { eq("organization_id", organizationId) }; order(column = "joined_at", order = Order.DESCENDING) }.decodeList()
    suspend fun saveMyOrganization(name: String, website: String, country: String, email: String, description: String, category: String, phone: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val profile = NewScopeOrganizationProfile(userId, name.trim(), website.trim().ifBlank { null }, country.trim().ifBlank { null }, email.trim().ifBlank { null }, description.trim().ifBlank { null }, category.trim().ifBlank { null }, phone.trim().ifBlank { null })
        val existing = ScopeBackend.client.from("scope_organization_profiles").select(columns = Columns.list("id")) {
            filter { eq("user_id", userId) }
            limit(count = 1)
        }.decodeList<ScopeRowId>().firstOrNull()
        if (existing == null) ScopeBackend.client.from("scope_organization_profiles").insert(profile)
        else ScopeBackend.client.from("scope_organization_profiles").update(profile) { filter { eq("user_id", userId) } }
        val savedProfile = loadMyOrganization() ?: error("Organization profile could not be loaded.")
        ScopeBackend.client.postgrest.rpc(
            "scope_ensure_organization_workspace_owner",
            buildJsonObject { put("p_organization_id", savedProfile.id) }
        )
    }

    suspend fun loadRaceLeaderboard(): List<ScopeRaceEntry> =
        ScopeBackend.client.from("scope_race_leaderboard_visible").select(
            columns = Columns.list("user_id", "display_name", "verified_referrals", "race_points", "race_rank")
        ) { order(column = "race_rank", order = Order.ASCENDING); limit(count = 100) }.decodeList()

    suspend fun loadMyReferrals(): List<ScopeReferral> {
        val userId = currentUserId() ?: return emptyList()
        return ScopeBackend.client.from("scope_referrals").select(
            columns = Columns.list("id", "inviter_id", "referred_user_id", "invitation_code", "created_at", "verified_at")
        ) { filter { eq("inviter_id", userId) }; order(column = "created_at", order = Order.DESCENDING); limit(count = 100) }.decodeList()
    }

    suspend fun loadCreatorMode(): ScopeCreatorMode? {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id ?: return null
        return ScopeBackend.client.from("scope_creator_mode_settings").select(
            columns = Columns.list("user_id", "creator_mode_enabled", "activation_threshold", "last_verified_follower_count")
        ) { filter { eq("user_id", userId) }; limit(count = 1) }.decodeList<ScopeCreatorMode>().firstOrNull()
    }

    suspend fun loadCreatorEligibility(): ScopeCreatorEligibility? {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id ?: return null
        return ScopeBackend.client.from("scope_creator_eligibility").select(
            columns = Columns.list("user_id", "follower_count", "required_followers", "monetization_eligible")
        ) { filter { eq("user_id", userId) }; limit(count = 1) }.decodeList<ScopeCreatorEligibility>().firstOrNull()
    }

    suspend fun loadCreatorDrafts(): List<ScopeCreatorDraft> =
        ScopeBackend.client.from("scope_creator_drafts").select(
            columns = Columns.list("id", "title", "content", "content_type", "created_at")
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 50)
        }.decodeList()

    suspend fun saveCreatorDraft(title: String, content: String) {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_creator_drafts").insert(
            NewScopeCreatorDraft(userId, title.trim().ifBlank { null }, content.trim())
        )
    }
    suspend fun markNotificationRead(notificationId: String) {
        ScopeBackend.client.postgrest.rpc(
            "scope_mark_activity_notification_read",
            buildJsonObject { put("notification_id", notificationId) }
        )
    }
    suspend fun loadCallHistory(peerId: String): List<ScopeCallLog> {
        val userId = currentUserId() ?: return emptyList()
        val columns = Columns.list("id", "caller_id", "recipient_id", "call_type", "status", "started_at", "duration_seconds")
        val outgoing = ScopeBackend.client.from("scope_call_logs").select(columns = columns) {
            filter { eq("caller_id", userId); eq("recipient_id", peerId) }
            order(column = "started_at", order = Order.DESCENDING)
            limit(count = 10)
        }.decodeList<ScopeCallLog>()
        val incoming = ScopeBackend.client.from("scope_call_logs").select(columns = columns) {
            filter { eq("caller_id", peerId); eq("recipient_id", userId) }
            order(column = "started_at", order = Order.DESCENDING)
            limit(count = 10)
        }.decodeList<ScopeCallLog>()
        return (outgoing + incoming).sortedByDescending { it.startedAt }.take(10)
    }
    suspend fun loadNotifications(): List<ScopeActivityNotification> =
        ScopeBackend.client.from("scope_activity_notifications").select(
            columns = Columns.list("id", "title", "message", "event_type", "is_read", "created_at")
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 60)
        }.decodeList()

    suspend fun loadAiConversations(): List<ScopeAiConversation> {
        val userId = currentUserId() ?: return emptyList()
        return ScopeBackend.client.from("scope_ai_conversations").select(
            columns = Columns.list("id", "user_id", "title", "created_at", "updated_at")
        ) {
            filter { eq("user_id", userId) }
            order(column = "updated_at", order = Order.DESCENDING)
            limit(count = 50)
        }.decodeList()
    }

    suspend fun createAiConversation(): ScopeAiConversation {
        val userId = currentUserId() ?: error("Please sign in again.")
        val conversation = ScopeAiConversation(
            id = UUID.randomUUID().toString(),
            userId = userId,
            title = "New conversation"
        )
        ScopeBackend.client.from("scope_ai_conversations").insert(
            NewScopeAiConversation(conversation.id, userId, conversation.title)
        )
        return conversation
    }

    suspend fun loadAiMessages(conversationId: String): List<ScopeAiMessage> =
        ScopeBackend.client.from("scope_ai_messages").select(
            columns = Columns.list("id", "conversation_id", "user_id", "role", "content", "media_url", "media_type", "created_at")
        ) {
            filter { eq("conversation_id", conversationId) }
            order(column = "created_at", order = Order.ASCENDING)
            limit(count = 300)
        }.decodeList()

    suspend fun renameAiConversation(conversationId: String, title: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_ai_conversations").update(
            ScopeAiConversationUpdate(title.trim().take(60).ifBlank { "New conversation" }, java.time.Instant.now().toString())
        ) {
            filter { eq("id", conversationId) }
            filter { eq("user_id", userId) }
        }
    }
    suspend fun saveAiMessage(conversationId: String, role: String, content: String, mediaUrl: String? = null, mediaType: String? = null) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_ai_messages").insert(
            NewScopeAiMessage(conversationId, userId, role, content, mediaUrl, mediaType)
        )
        ScopeBackend.client.from("scope_ai_conversations").update(
            ScopeAiConversationTouch(java.time.Instant.now().toString())
        ) { filter { eq("id", conversationId) }; filter { eq("user_id", userId) } }
    }

    suspend fun uploadAiImage(bytes: ByteArray): String {
        val userId = currentUserId() ?: error("Please sign in again.")
        require(bytes.isNotEmpty() && bytes.size <= 25 * 1024 * 1024) { "The generated image is empty or too large." }
        val path = "$userId/ai/${UUID.randomUUID()}.jpg"
        val bucket = ScopeBackend.client.storage.from("scope-media")
        bucket.upload(path, bytes) { contentType = ContentType.parse("image/jpeg") }
        return bucket.publicUrl(path)
    }

    suspend fun generateScopeAiVideo(prompt: String): String = withContext(Dispatchers.IO) {
        val accessToken = ScopeBackend.client.auth.currentSessionOrNull()?.accessToken
            ?: error("Your session has expired. Please sign in again.")
        val connection = (URL("https://scope-social.hamjuma66.workers.dev/api/ai/video").openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 20000
            readTimeout = 240000
            doOutput = true
            setRequestProperty("Authorization", "Bearer $accessToken")
            setRequestProperty("Content-Type", "application/json")
        }
        try {
            val body = JSONObject().put("prompt", prompt.trim().take(10000)).put("generate_audio", true).toString()
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val responseText = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            val response = runCatching { JSONObject(responseText) }.getOrElse {
                throw IllegalStateException("SCOPE AI returned an unreadable video response.")
            }
            if (status !in 200..299) throw IllegalStateException(response.optString("error").ifBlank { "Video generation is unavailable ($status)." })
            response.optString("videoUrl").ifBlank { throw IllegalStateException("SCOPE AI did not return a video.") }
        } finally { connection.disconnect() }
    }

    suspend fun uploadAiVideoFromUrl(videoUrl: String): String = withContext(Dispatchers.IO) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val uri = java.net.URI(videoUrl)
        require(uri.scheme == "https" && !uri.host.isNullOrBlank()) { "The generated video URL is not secure." }
        val connection = (URL(videoUrl).openConnection() as HttpURLConnection).apply {
            connectTimeout = 20000
            readTimeout = 180000
            instanceFollowRedirects = true
        }
        try {
            if (connection.responseCode !in 200..299) error("Could not download the generated video.")
            val output = java.io.ByteArrayOutputStream()
            val buffer = ByteArray(8192)
            var total = 0
            connection.inputStream.use { input ->
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    total += count
                    require(total <= 24 * 1024 * 1024) { "The generated video is larger than the 24 MB SCOPE media limit." }
                    output.write(buffer, 0, count)
                }
            }
            val bytes = output.toByteArray()
            require(bytes.isNotEmpty()) { "The generated video was empty." }
            val path = "$userId/ai/${UUID.randomUUID()}.mp4"
            val bucket = ScopeBackend.client.storage.from("scope-media")
            bucket.upload(path, bytes) { contentType = ContentType.parse("video/mp4") }
            bucket.publicUrl(path)
        } finally { connection.disconnect() }
    }
    suspend fun askScopeAi(history: List<Pair<String, String>>): String = withContext(Dispatchers.IO) {
        val accessToken = ScopeBackend.client.auth.currentSessionOrNull()?.accessToken
            ?: error("Your session has expired. Please sign in again.")
        val endpoint = URL("https://scope-social.hamjuma66.workers.dev/api/ai/assistant")
        val connection = (endpoint.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 20000
            readTimeout = 90000
            doOutput = true
            setRequestProperty("Authorization", "Bearer $accessToken")
            setRequestProperty("Content-Type", "application/json")
        }
        try {
            val messages = JSONArray()
            history.takeLast(16).forEach { (role, content) ->
                messages.put(JSONObject().put("role", role).put("content", content.take(4000)))
            }
            val body = JSONObject().put("messages", messages).toString()
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            val responseStream = if (status in 200..299) connection.inputStream else connection.errorStream
            val responseText = responseStream?.bufferedReader()?.use { it.readText() }.orEmpty()
            val response = runCatching { JSONObject(responseText) }.getOrElse {
                throw IllegalStateException("SCOPE AI returned an unreadable response.")
            }
            if (status !in 200..299) {
                throw IllegalStateException(response.optString("error").ifBlank { "SCOPE AI is temporarily unavailable ($status)." })
            }
            response.optString("reply").ifBlank { "I couldn't generate a reply just now. Please try again." }
        } finally {
            connection.disconnect()
        }
    }

    suspend fun generateScopeAiImage(prompt: String): ByteArray = withContext(Dispatchers.IO) {
        val accessToken = ScopeBackend.client.auth.currentSessionOrNull()?.accessToken
            ?: error("Your session has expired. Please sign in again.")
        val connection = (URL("https://scope-social.hamjuma66.workers.dev/api/ai/image").openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 20000
            readTimeout = 120000
            doOutput = true
            setRequestProperty("Authorization", "Bearer $accessToken")
            setRequestProperty("Content-Type", "application/json")
        }
        try {
            val body = JSONObject().put("prompt", prompt.trim().take(2048)).toString()
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val responseText = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            val response = runCatching { JSONObject(responseText) }.getOrElse {
                throw IllegalStateException("SCOPE AI returned an unreadable image response.")
            }
            if (status !in 200..299) {
                throw IllegalStateException(response.optString("error").ifBlank { "Image generation is temporarily unavailable ($status)." })
            }
            val dataUri = response.optString("dataURI")
            val encoded = dataUri.substringAfter(",", "")
            if (encoded.isBlank()) throw IllegalStateException("SCOPE AI did not return an image.")
            android.util.Base64.decode(encoded, android.util.Base64.DEFAULT)
        } finally {
            connection.disconnect()
        }
    }

    suspend fun searchOnlineMusic(query: String): List<ScopeMusicSearchResult> = withContext(Dispatchers.IO) {
        if (query.isBlank()) return@withContext emptyList()
        val url = URL("https://itunes.apple.com/search?term=" + java.net.URLEncoder.encode(query.trim(), "UTF-8") + "&entity=song&limit=25")
        val connection = url.openConnection() as HttpURLConnection
        connection.connectTimeout = 15000; connection.readTimeout = 20000
        try {
            val text = connection.inputStream.bufferedReader().use { it.readText() }
            val results = JSONObject(text).optJSONArray("results") ?: JSONArray()
            (0 until results.length()).mapNotNull { index ->
                val item = results.optJSONObject(index) ?: return@mapNotNull null
                val trackId = item.optLong("trackId").takeIf { it > 0 }?.toString() ?: return@mapNotNull null
                val trackUrl = item.optString("trackViewUrl").takeIf { it.startsWith("https://") } ?: return@mapNotNull null
                ScopeMusicSearchResult(trackId, item.optString("trackName"), item.optString("artistName").takeIf { it.isNotBlank() }, item.optString("collectionName").takeIf { it.isNotBlank() }, item.optString("artworkUrl100").takeIf { it.isNotBlank() }, item.optString("previewUrl").takeIf { it.isNotBlank() }, trackUrl, (item.optLong("trackTimeMillis") / 1000).toInt())
            }
        } finally { connection.disconnect() }
    }

    suspend fun registerAppleMusicTrack(track: ScopeMusicSearchResult): String = withContext(Dispatchers.IO) {
        val accessToken = ScopeBackend.client.auth.currentSessionOrNull()?.accessToken ?: error("Please sign in again.")
        val endpoint = BuildConfig.SUPABASE_URL.trimEnd('/') + "/rest/v1/rpc/scope_register_apple_music_track"
        val connection = (URL(endpoint).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"; connectTimeout = 15000; readTimeout = 20000; doOutput = true
            setRequestProperty("apikey", BuildConfig.SUPABASE_PUBLISHABLE_KEY)
            setRequestProperty("Authorization", "Bearer " + accessToken)
            setRequestProperty("Content-Type", "application/json")
        }
        try {
            val body = JSONObject().put("p_provider_track_id", track.providerTrackId).put("p_title", track.title).put("p_artist", track.artist ?: JSONObject.NULL).put("p_album", track.album ?: JSONObject.NULL).put("p_artwork_url", track.artworkUrl ?: JSONObject.NULL).put("p_preview_url", track.previewUrl ?: JSONObject.NULL).put("p_track_url", track.trackUrl).put("p_duration_seconds", track.durationSeconds ?: 0).toString()
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val response = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (status !in 200..299) throw IllegalStateException("Could not add this song to SCOPE Music: " + response.take(240))
            response.trim().trim('"')
        } finally { connection.disconnect() }
    }

    suspend fun saveMusicTrack(trackId: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        val exists = ScopeBackend.client.from("scope_music_saved").select(columns = Columns.list("id")) { filter { eq("user_id", userId) }; filter { eq("track_id", trackId) }; limit(count = 1) }.decodeList<ScopeRowId>().isNotEmpty()
        if (!exists) ScopeBackend.client.from("scope_music_saved").insert(NewScopeSavedMusicTrack(userId, trackId))
    }

    suspend fun loadAvailableMusicTracks(): List<ScopeMusicTrack> =
        ScopeBackend.client.from("scope_music_tracks").select(columns = Columns.list("id", "title", "artist", "album", "artwork_url", "preview_url", "track_url", "duration_seconds")) {
            filter { eq("is_available", true) }; order(column = "title", order = Order.ASCENDING); limit(count = 200)
        }.decodeList()

    suspend fun loadSavedMusicTracks(): List<ScopeMusicTrack> {
        val savedIds = loadSavedMusicTrackIds()
        if (savedIds.isEmpty()) return emptyList()
        return loadAvailableMusicTracks().filter { it.id in savedIds }
    }
    suspend fun loadSavedMusicTrackIds(): Set<String> {
        val userId = currentUserId() ?: return emptySet()
        return ScopeBackend.client.from("scope_music_saved").select(columns = Columns.list("track_id")) { filter { eq("user_id", userId) }; limit(count = 200) }.decodeList<ScopeSavedMusicTrack>().map { it.trackId }.toSet()
    }

    suspend fun loadPostMusic(): List<ScopePostMusicItem> =
        ScopeBackend.client.from("scope_post_music").select(
            columns = Columns.list("post_id", "track:scope_music_tracks(id,title,artist,album,artwork_url,preview_url,track_url,duration_seconds)")
        ).decodeList()
    suspend fun attachMusicToPost(postId: String, trackId: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_post_music").insert(NewScopePostMusic(postId, userId, trackId))
    }

    suspend fun loadSavedMarketProductIds(): Set<String> {
        val userId = currentUserId() ?: return emptySet()
        val rows = ScopeBackend.client.from("scope_market_product_interactions").select(
            columns = Columns.list("product_id")
        ) { filter { eq("user_id", userId); eq("interaction_type", "save") }; limit(count = 500) }.decodeList<JsonObject>()
        return rows.mapNotNull { it["product_id"]?.toString()?.trim('"') }.toSet()
    }

    suspend fun toggleMarketProductSave(productId: String): Boolean {
        val userId = currentUserId() ?: error("Please sign in again.")
        val rows = ScopeBackend.client.from("scope_market_product_interactions").select(
            columns = Columns.list("id")
        ) { filter { eq("user_id", userId); eq("product_id", productId); eq("interaction_type", "save") }; limit(count = 20) }.decodeList<JsonObject>()
        if (rows.isNotEmpty()) {
            rows.forEach { row ->
                val id = row["id"]?.toString()?.trim('"') ?: return@forEach
                ScopeBackend.client.from("scope_market_product_interactions").delete { filter { eq("id", id); eq("user_id", userId) } }
            }
            return false
        }
        ScopeBackend.client.from("scope_market_product_interactions").insert(NewScopeMarketInteraction(userId, productId, "save"))
        return true
    }

    suspend fun loadMarketPurchases(): List<ScopeMarketPurchase> {
        val userId = currentUserId() ?: return emptyList()
        val columns = Columns.list("id", "buyer_id", "product_id", "seller_id", "order_reference", "quantity", "unit_price", "total_amount", "currency", "purchase_status", "payment_status", "purchased_at")
        val buyer = ScopeBackend.client.from("scope_market_purchases").select(columns = columns) {
            filter { eq("buyer_id", userId) }; order(column = "created_at", order = Order.DESCENDING); limit(count = 100)
        }.decodeList<ScopeMarketPurchase>()
        val seller = ScopeBackend.client.from("scope_market_purchases").select(columns = columns) {
            filter { eq("seller_id", userId) }; order(column = "created_at", order = Order.DESCENDING); limit(count = 100)
        }.decodeList<ScopeMarketPurchase>()
        return (buyer + seller).distinctBy { it.id }.sortedByDescending { it.purchasedAt.orEmpty() }
    }

    suspend fun requestMarketPurchase(product: ScopeMarketProduct, quantity: Int = 1): String {
        val userId = currentUserId() ?: error("Please sign in again.")
        require(product.sellerId != userId) { "You cannot request to buy your own listing." }
        val unitPrice = product.price ?: error("Contact the seller for the price of this listing.")
        require(unitPrice >= 0.0 && quantity > 0) { "Enter a valid quantity and price." }
        val reference = "SCOPE-" + UUID.randomUUID().toString().take(8).uppercase()
        ScopeBackend.client.from("scope_market_purchases").insert(
            NewScopeMarketPurchase(userId, product.id, product.sellerId, reference, quantity, unitPrice, unitPrice * quantity, product.currency ?: "KES")
        )
        ScopeBackend.client.from("scope_market_product_interactions").insert(NewScopeMarketInteraction(userId, product.id, "purchase"))
        return reference
    }
    suspend fun loadMarketProducts(): List<ScopeMarketProduct> =
        ScopeBackend.client.from("scope_market_products").select(
            columns = Columns.list("id", "seller_id", "product_name", "description", "category", "price", "currency", "product_condition", "location", "contact_method", "contact_details", "listing_status")
        ) { filter { eq("listing_status", "active") }; order(column = "submitted_at", order = Order.DESCENDING); limit(count = 100) }.decodeList()

    suspend fun loadMyMarketProducts(): List<ScopeMarketProduct> {
        val userId = currentUserId() ?: return emptyList()
        return ScopeBackend.client.from("scope_market_products").select(
            columns = Columns.list("id", "seller_id", "product_name", "description", "category", "price", "currency", "product_condition", "location", "contact_method", "contact_details", "listing_status")
        ) { filter { eq("seller_id", userId) }; order(column = "submitted_at", order = Order.DESCENDING); limit(count = 100) }.decodeList()
    }

    suspend fun publishMarketProduct(name: String, description: String, category: String, price: Double?, currency: String, condition: String, location: String, contactMethod: String, contactDetails: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_market_products").insert(
            NewScopeMarketProduct(userId, name.trim(), description.trim().ifBlank { null }, category.trim().ifBlank { null }, price, currency, condition, location.trim().ifBlank { null }, contactMethod, contactDetails.trim().ifBlank { null })
        )
    }

    suspend fun updateMarketListingStatus(productId: String, status: String) {
        val userId = currentUserId() ?: error("Please sign in again.")
        ScopeBackend.client.from("scope_market_products").update(mapOf("listing_status" to status)) { filter { eq("id", productId) }; filter { eq("seller_id", userId) } }
    }
    suspend fun loadOpportunities(): List<ScopeOpportunity> =
        ScopeBackend.client.from("opportunities").select(
            columns = Columns.list(
                "id", "title", "organization", "description", "category", "opportunity_type",
                "country", "region", "city", "application_url", "is_verified", "deadline"
            )
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 60)
        }.decodeList()
    suspend fun loadSavedOpportunityIds(): Set<String> {
        val userId = currentUserId() ?: return emptySet()
        return ScopeBackend.client.from("saved_opportunities").select(columns = Columns.list("opportunity_id")) {
            filter { eq("user_id", userId) }
        }.decodeList<ScopeSavedOpportunity>().map { it.opportunityId }.toSet()
    }

    suspend fun toggleSavedOpportunity(opportunityId: String): Boolean {
        val userId = currentUserId() ?: error("Please sign in again.")
        val existing = ScopeBackend.client.from("saved_opportunities").select(columns = Columns.list("id")) {
            filter { eq("user_id", userId); eq("opportunity_id", opportunityId) }
            limit(count = 1)
        }.decodeList<ScopeRowId>().firstOrNull()
        if (existing == null) {
            ScopeBackend.client.from("saved_opportunities").insert(NewScopeSavedOpportunity(userId, opportunityId))
            return true
        }
        ScopeBackend.client.from("saved_opportunities").delete {
            filter { eq("user_id", userId); eq("opportunity_id", opportunityId) }
        }
        return false
    }

}
