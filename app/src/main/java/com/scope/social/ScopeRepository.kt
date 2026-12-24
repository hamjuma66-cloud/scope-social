package com.scope.social

import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.query.Columns
import io.github.jan.supabase.postgrest.query.Order
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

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
    @SerialName("user_id") val userId: String,
    val content: String,
    val visibility: String = "followers_only",
    @SerialName("post_type") val postType: String = "post",
    val category: String = "casual"
)

@Serializable
data class ScopeCommunity(
    val id: String,
    val name: String,
    val description: String? = null,
    @SerialName("created_by") val createdBy: String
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
data class ScopeOpportunity(
    val id: String,
    val title: String,
    val organization: String,
    val description: String,
    val category: String,
    val country: String,
    val region: String? = null,
    val city: String? = null,
    @SerialName("application_url") val applicationUrl: String? = null,
    @SerialName("is_verified") val isVerified: Boolean = false,
    val deadline: String? = null
)

object ScopeRepository {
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

    suspend fun publishPost(content: String) {
        val userId = ScopeBackend.client.auth.currentSessionOrNull()?.user?.id
            ?: error("Your session has expired. Please sign in again.")
        ScopeBackend.client.from("posts").insert(NewScopePost(userId = userId, content = content.trim()))
    }

    suspend fun loadCommunities(): List<ScopeCommunity> =
        ScopeBackend.client.from("communities").select(
            columns = Columns.list("id", "name", "description", "created_by")
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 60)
        }.decodeList()

    suspend fun loadNotifications(): List<ScopeActivityNotification> =
        ScopeBackend.client.from("scope_activity_notifications").select(
            columns = Columns.list("id", "title", "message", "event_type", "is_read", "created_at")
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 60)
        }.decodeList()

    suspend fun loadOpportunities(): List<ScopeOpportunity> =
        ScopeBackend.client.from("opportunities").select(
            columns = Columns.list(
                "id", "title", "organization", "description", "category",
                "country", "region", "city", "application_url", "is_verified", "deadline"
            )
        ) {
            order(column = "created_at", order = Order.DESCENDING)
            limit(count = 60)
        }.decodeList()
}
