package com.wordduel.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import com.wordduel.app.data.Screen
import com.wordduel.app.data.ThemeSeed
import com.wordduel.app.ui.components.AboutDialog
import com.wordduel.app.ui.components.ConfettiBurst
import com.wordduel.app.ui.components.arcadeBlink
import com.wordduel.app.ui.screens.GameScreen
import com.wordduel.app.ui.screens.LobbyScreen
import com.wordduel.app.ui.screens.OverScreen
import com.wordduel.app.ui.screens.WaitingScreen
import com.wordduel.app.ui.theme.WordDuelAmbientBackdrop
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelTheme
import com.wordduel.app.ui.theme.WordDuelWarn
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
    var themeSheetOpen by remember { mutableStateOf(false) }
    var aboutOpen by remember { mutableStateOf(false) }

    LaunchedEffect(state.snackbarMessage) {
        val msg = state.snackbarMessage
        if (!msg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(msg)
            viewModel.dismissSnackbar()
        }
    }

    val overResult = state.gameOverResult
    val shouldCelebrate = state.screen == Screen.OVER && overResult != null && (
        (!overResult.isSolo && !overResult.draw && overResult.winner != null &&
            overResult.winner == state.players.firstOrNull { it.id == state.myPlayerId }?.name) ||
            (overResult.isSolo && state.isNewBest)
    )

    WordDuelAmbientBackdrop {
        Box(modifier = Modifier.fillMaxSize()) {
            Scaffold(
            containerColor = Color.Transparent,
            modifier = Modifier
                .fillMaxSize()
                .imePadding(),
            snackbarHost = { SnackbarHost(snackbarHostState) },
            topBar = {
                TopAppBar(
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = Color.Transparent,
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
                                border = BorderStroke(2.dp, MaterialTheme.colorScheme.primary),
                                modifier = Modifier.size(40.dp),
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        imageVector = Icons.Rounded.Bolt,
                                        contentDescription = null,
                                        modifier = Modifier.size(22.dp),
                                    )
                                }
                            }
                            Column {
                                Text(
                                    text = "WORDDUEL",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(6.dp)
                                            .clip(RoundedCornerShape(2.dp))
                                            .background(if (state.connected) WordDuelGo else WordDuelWarn)
                                            .arcadeBlink(),
                                    )
                                    Text(
                                        text = if (state.connected) "ARCADE BETA" else "CONNECTING...",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = WordDuelWarn,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1,
                                    )
                                }
                            }
                        }
                    },
                    actions = {
                        Row(
                            modifier = Modifier.padding(end = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            TonalHeaderButton(
                                icon = if (state.muted) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                                contentDescription = if (state.muted) "Unmute" else "Mute",
                                active = false,
                                onClick = viewModel::toggleMute,
                            )
                            TonalHeaderButton(
                                icon = Icons.Rounded.Palette,
                                contentDescription = "Appearance & Theme",
                                active = themeSheetOpen,
                                onClick = { themeSheetOpen = true },
                            )
                            TonalHeaderButton(
                                icon = Icons.Rounded.Info,
                                contentDescription = "About WordDuel",
                                active = aboutOpen,
                                onClick = { aboutOpen = true },
                            )
                        }
                    },
                )
            },
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
            ) {
                AnimatedVisibility(
                    visible = !state.connected,
                    enter = expandVertically() + fadeIn(),
                    exit = shrinkVertically() + fadeOut(),
                ) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        contentColor = MaterialTheme.colorScheme.onErrorContainer,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 6.dp),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.WifiOff,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = if (state.reconnecting) {
                                    "Connection lost — reconnecting to your match..."
                                } else {
                                    "Connecting to game server..."
                                },
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                }

                AnimatedContent(
                    targetState = state.screen,
                    modifier = Modifier.weight(1f),
                    transitionSpec = {
                        val forward = targetState.ordinal >= initialState.ordinal
                        (slideInHorizontally(
                            animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
                        ) { width -> if (forward) width / 3 else -width / 3 } +
                            fadeIn(tween(220)) +
                            scaleIn(initialScale = 0.96f))
                            .togetherWith(
                                slideOutHorizontally(
                                    animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
                                ) { width -> if (forward) -width / 3 else width / 3 } +
                                    fadeOut(tween(160)),
                            )
                    },
                    label = "screenTransition",
                ) { screen ->
                    when (screen) {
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

                        Screen.WAITING -> Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .verticalScroll(rememberScrollState())
                                .padding(horizontal = 16.dp, vertical = 12.dp),
                        ) {
                            WaitingScreen(
                                roomCode = state.roomCode,
                                mode = state.mode,
                                turnSeconds = state.turnSeconds,
                                gameDuration = state.gameDuration,
                                onCancel = viewModel::leaveRoom,
                            )
                        }

                        Screen.GAME -> Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .verticalScroll(rememberScrollState())
                                .padding(horizontal = 16.dp, vertical = 8.dp),
                        ) {
                            GameScreen(
                                state = state,
                                onSubmitWord = viewModel::submitWord,
                                onGiveUp = viewModel::giveUp,
                                onRequestEndGame = viewModel::requestEndGame,
                                onAcceptEndGame = viewModel::acceptEndGame,
                                onDeclineEndGame = viewModel::declineEndGame,
                                onClearPenaltyFlash = viewModel::clearPenaltyFlash,
                                onLowTimeTick = viewModel::playLowTimeTick,
                            )
                        }

                        Screen.OVER -> Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .verticalScroll(rememberScrollState())
                                .padding(horizontal = 16.dp, vertical = 12.dp),
                        ) {
                            OverScreen(
                                state = state,
                                onRematch = viewModel::requestRematch,
                                onMainMenu = viewModel::leaveRoom,
                            )
                        }
                    }
                }
            }
        }

            // Full-screen edge-to-edge confetti overlay above header & cards
            ConfettiBurst(
                active = shouldCelebrate,
                triggerKey = overResult,
                modifier = Modifier
                    .fillMaxSize()
                    .zIndex(10f),
            )
        }
    }

    if (themeSheetOpen) {
        ModalBottomSheet(
            onDismissRequest = { themeSheetOpen = false },
            containerColor = MaterialTheme.colorScheme.surfaceContainerHigh,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Text(
                    text = "Appearance",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                )

                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            AnimatedContent(
                                targetState = effectiveDark,
                                label = "themeModeIcon",
                            ) { dark ->
                                Icon(
                                    imageVector = if (dark) Icons.Rounded.DarkMode else Icons.Rounded.LightMode,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                )
                            }
                            Text(
                                text = "Dark Theme",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                        Switch(
                            checked = effectiveDark,
                            onCheckedChange = { viewModel.toggleDarkMode(effectiveDark) },
                        )
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "Material You Seed",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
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

                Spacer(Modifier.height(4.dp))
            }
        }
    }

    if (aboutOpen) {
        AboutDialog(
            connected = state.connected,
            serverUrl = state.serverUrl,
            onDismiss = { aboutOpen = false },
        )
    }
}

/** Tonal circular header button matching apps/web/src/App.tsx. */
@Composable
private fun TonalHeaderButton(
    icon: ImageVector,
    contentDescription: String,
    active: Boolean,
    onClick: () -> Unit,
) {
    val bg by animateColorAsState(
        targetValue = if (active) {
            MaterialTheme.colorScheme.primaryContainer
        } else {
            MaterialTheme.colorScheme.surfaceContainerHigh
        },
        label = "headerBtnBg",
    )
    val fg by animateColorAsState(
        targetValue = if (active) {
            MaterialTheme.colorScheme.onPrimaryContainer
        } else {
            MaterialTheme.colorScheme.onSurface
        },
        label = "headerBtnFg",
    )

    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(10.dp),
        color = bg,
        contentColor = fg,
        border = BorderStroke(1.5.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.75f)),
        modifier = Modifier.size(36.dp),
    ) {
        Box(contentAlignment = Alignment.Center) {
            AnimatedContent(
                targetState = icon,
                transitionSpec = { (fadeIn(tween(150)) + scaleIn(initialScale = 0.8f)) togetherWith fadeOut(tween(120)) },
                label = "headerIcon",
            ) { currentIcon ->
                Icon(
                    imageVector = currentIcon,
                    contentDescription = contentDescription,
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }
}
