package com.scope.social

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import kotlinx.coroutines.launch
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
    ScopeDestination("Profile", Icons.Filled.Person, "Your SCOPE identity and account.")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { ScopeApp() }
    }
}

@Composable
private fun ScopeApp() {
    var checkingSession by remember { mutableStateOf(true) }
    var signedIn by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        signedIn = runCatching {
            ScopeBackend.client.auth.currentSessionOrNull() != null
        }.getOrDefault(false)
        checkingSession = false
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
                signedIn -> ScopeHome(onSignOut = { signedIn = false })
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
                            ScopeBackend.client.gotrue.signUpWith(Email) {
                                this.email = email.trim()
                                this.password = password
                                data = buildJsonObject { put("display_name", displayName.trim()) }
                            }
                            message = "Account request submitted. Check your email if confirmation is required, then sign in."
                            registering = false
                        } else {
                            ScopeBackend.client.gotrue.signInWith(Email) {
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
private fun ScopeHome(onSignOut: () -> Unit) {
    var selectedTab by rememberSaveable { mutableIntStateOf(0) }
    val scope = rememberCoroutineScope()

    Scaffold(
        bottomBar = {
            NavigationBar {
                destinations.forEachIndexed { index, destination ->
                    NavigationBarItem(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        icon = { Icon(destination.icon, contentDescription = destination.label) },
                        label = { Text(destination.label) }
                    )
                }
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding).padding(horizontal = 20.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(top = 20.dp, bottom = 24.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("SCOPE", fontSize = 27.sp, fontWeight = FontWeight.Black, letterSpacing = 4.sp)
                        Text("Discover. Connect. Create. Grow.", style = MaterialTheme.typography.labelMedium)
                    }
                    TextButton(onClick = {
                        scope.launch {
                            runCatching { ScopeBackend.client.gotrue.signOut() }
                            onSignOut()
                        }
                    }) { Text("Sign out") }
                }
            }
            item {
                Text(destinations[selectedTab].label, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                Text(
                    destinations[selectedTab].description,
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(top = 6.dp, bottom = 22.dp)
                )
            }
            item {
                Text(
                    "Your SCOPE account is connected.",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    "This is the native foundation. Feature modules are being integrated against the existing SCOPE database and permissions.",
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(top = 8.dp, bottom = 28.dp)
                )
            }
        }
    }
}
