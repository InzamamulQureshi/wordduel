package com.wordduel.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.wordduel.app.data.Screen
import com.wordduel.app.data.ThemeSeed
import com.wordduel.app.ui.components.AboutDialog
import com.wordduel.app.ui.screens.GameScreen
import com.wordduel.app.ui.screens.LobbyScreen
import com.wordduel.app.ui.screens.OverScreen
import com.wordduel.app.ui.screens.WaitingScreen
import com.wordduel.app.ui.theme.WordDuelTheme
import com.wordduel.app.viewmodel.GameViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: GameViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleDeepLink(intent)

        setContent {
            val state by viewModel.state.collectAsState()
            val systemDark = isSystemInDarkTheme()
            val effectiveDark = state.darkMode ?: systemDark

            WordDuelTheme(
                darkModeOverride = state.darkMode,
                themeSeed = state.themeSeed,
            ) {
                WordDuelAppContent(
                    viewModel = viewModel,
                    effectiveDark = effectiveDark,
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleDeepLink(intent)
    }

    private fun handleDeepLink(intent: Intent?) {
        val roomParam = intent?.data?.getQueryParameter("room")
        if (!roomParam.isNullOrBlank()) {
            viewModel.applyDeepLinkRoomCode(roomParam)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
private fun WordDuelAppContent(
    viewModel: GameViewModel,
    effectiveDark: Boolean,
) {
    val state by viewModel.state.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    var paletteOpen by remember { mutableStateOf(false) }
    var aboutOpen by remember { mutableStateOf(false) }

    LaunchedEffect(state.snackbarMessage) {
        val msg = state.snackbarMessage
        if (!msg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(msg)
            viewModel.dismissSnackbar()
        }
    }

    Scaffold(
        modifier = Modifier
            .fillMaxSize()
            .imePadding(),
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface,
                ),
                title = {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.primaryContainer,
                            contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.size(36.dp),
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Rounded.Bolt,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp),
                                )
                            }
                        }
                        Column {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Text(
                                    text = "WordDuel",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.ExtraBold,
                                )
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = MaterialTheme.colorScheme.tertiaryContainer,
                                    contentColor = MaterialTheme.colorScheme.onTertiaryContainer,
                                ) {
                                    Text(
                                        text = "BETA",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                    )
                                }
                            }
                        }
                    }
                },
                actions = {
                    FilledTonalIconButton(onClick = { aboutOpen = true }) {
                        Icon(Icons.Rounded.Info, contentDescription = "About WordDuel")
                    }
                    IconButton(onClick = viewModel::toggleMute) {
                        Icon(
                            imageVector = if (state.muted) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                            contentDescription = if (state.muted) "Unmute" else "Mute",
                        )
                    }
                    IconButton(onClick = { paletteOpen = !paletteOpen }) {
                        Icon(Icons.Rounded.Palette, contentDescription = "Theme Seed")
                    }
                    IconButton(onClick = { viewModel.toggleDarkMode(effectiveDark) }) {
                        Icon(
                            imageVector = if (effectiveDark) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                            contentDescription = "Toggle theme mode",
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            AnimatedVisibility(visible = paletteOpen) {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainer,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = "Material You Palette",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Spacer(Modifier.height(8.dp))
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            ThemeSeed.entries.forEach { seed ->
                                val selected = state.themeSeed == seed
                                FilterChip(
                                    selected = selected,
                                    onClick = { viewModel.selectThemeSeed(seed) },
                                    label = { Text(seed.label) },
                                    leadingIcon = {
                                        Box(
                                            modifier = Modifier
                                                .size(12.dp)
                                                .clip(CircleShape)
                                                .background(
                                                    if (seed == ThemeSeed.DYNAMIC) {
                                                        MaterialTheme.colorScheme.primary
                                                    } else {
                                                        Color(seed.hex)
                                                    },
                                                )
                                                .border(
                                                    width = 1.dp,
                                                    color = MaterialTheme.colorScheme.outlineVariant,
                                                    shape = CircleShape,
                                                ),
                                        )
                                    },
                                )
                            }
                        }
                    }
                }
            }

            if (!state.connected) {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.errorContainer,
                    contentColor = MaterialTheme.colorScheme.onErrorContainer,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text(
                        text = if (state.reconnecting) {
                            "Connection lost — reconnecting to your match..."
                        } else {
                            "Connecting to game server..."
                        },
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    )
                }
            }

            when (state.screen) {
                Screen.LOBBY -> LobbyScreen(
                    connected = state.connected,
                    savedName = state.savedName,
                    pbScore = state.pbScore,
                    pbChain = state.pbChain,
                    deepLinkRoomCode = state.deepLinkRoomCode,
                    onStartSolo = viewModel::startSolo,
                    onCreateRoom = viewModel::createRoom,
                    onJoinRoom = viewModel::joinRoom,
                )

                Screen.WAITING -> WaitingScreen(
                    roomCode = state.roomCode,
                    mode = state.mode,
                    turnSeconds = state.turnSeconds,
                    gameDuration = state.gameDuration,
                    onCancel = viewModel::leaveRoom,
                )

                Screen.GAME -> GameScreen(
                    state = state,
                    onSubmitWord = viewModel::submitWord,
                    onGiveUp = viewModel::giveUp,
                    onRequestEndGame = viewModel::requestEndGame,
                    onAcceptEndGame = viewModel::acceptEndGame,
                    onDeclineEndGame = viewModel::declineEndGame,
                    onClearPenaltyFlash = viewModel::clearPenaltyFlash,
                    onLowTimeTick = viewModel::playLowTimeTick,
                )

                Screen.OVER -> OverScreen(
                    state = state,
                    onRematch = viewModel::requestRematch,
                    onMainMenu = viewModel::leaveRoom,
                )
            }

            Spacer(Modifier.height(16.dp))
        }
    }

    if (aboutOpen) {
        AboutDialog(
            connected = state.connected,
            serverUrl = state.serverUrl,
            onUpdateServerUrl = viewModel::updateServerUrl,
            onDismiss = { aboutOpen = false },
        )
    }
}
