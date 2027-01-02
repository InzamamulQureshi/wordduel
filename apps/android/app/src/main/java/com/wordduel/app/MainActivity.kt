package com.wordduel.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import com.wordduel.app.data.Screen
import com.wordduel.app.data.ThemeSeed
import com.wordduel.app.ui.components.AboutDialog
import com.wordduel.app.ui.components.ConfettiBurst
import com.wordduel.app.ui.components.RulesView
import com.wordduel.app.ui.screens.GameScreen
import com.wordduel.app.ui.screens.LobbyScreen
import com.wordduel.app.ui.screens.OverScreen
import com.wordduel.app.ui.screens.WaitingScreen
import com.wordduel.app.ui.theme.CheckerStripe
import com.wordduel.app.ui.theme.WordDuelAmbientBackdrop
import com.wordduel.app.ui.theme.WordDuelTheme
import com.wordduel.app.ui.theme.WordDuelWarn
import com.wordduel.app.viewmodel.GameViewModel

private data class PaletteChoice(
    val seed: ThemeSeed,
    val label: String,
    val darkOverride: Boolean?,
    val swatch: Color,
)

private val ARCADE_CHOICES = listOf(
    PaletteChoice(ThemeSeed.AMBER, "Cabinet '88", true, Color(0xFFF5A623)),
    PaletteChoice(ThemeSeed.TEAL, "Namco Black", true, Color(0xFF38BDF8)),
    PaletteChoice(ThemeSeed.INDIGO, "Neo-Geo Navy", true, Color(0xFFFFBE0B)),
    PaletteChoice(ThemeSeed.CRIMSON, "Famicom Cream", false, Color(0xFFC92A2A)),
)

class MainActivity : ComponentActivity() {
    private val viewModel: GameViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleDeepLink(intent)

        setContent {
            val state by viewModel.state.collectAsState()
            WordDuelTheme(
                darkModeOverride = state.darkMode,
                themeSeed = state.themeSeed,
            ) {
                WordDuelAppContent(viewModel = viewModel)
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
private fun WordDuelAppContent(viewModel: GameViewModel) {
    val state by viewModel.state.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    var themeSheetOpen by remember { mutableStateOf(false) }
    var aboutOpen by remember { mutableStateOf(false) }
    var rulesOpen by remember { mutableStateOf(false) }

    LaunchedEffect(state.snackbarMessage) {
        val msg = state.snackbarMessage
        if (!msg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(msg)
            viewModel.dismissSnackbar()
        }
    }

    LaunchedEffect(state.screen) {
        if (state.screen == Screen.GAME) rulesOpen = false
    }

    val overResult = state.gameOverResult
    val shouldCelebrate = state.screen == Screen.OVER && overResult != null && (
        (!overResult.isSolo && !overResult.draw && overResult.winner != null &&
            overResult.winner == state.players.firstOrNull { it.id == state.myPlayerId }?.name) ||
            (overResult.isSolo && state.isNewBest)
    )
    val isGame = state.screen == Screen.GAME && !rulesOpen

    WordDuelAmbientBackdrop {
        Box(modifier = Modifier.fillMaxSize()) {
            Scaffold(
                containerColor = Color.Transparent,
                modifier = Modifier
                    .fillMaxSize()
                    .imePadding(),
                snackbarHost = { SnackbarHost(snackbarHostState) },
                topBar = {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.surfaceContainer.copy(alpha = 0.78f))
                            .statusBarsPadding(),
                    ) {
                        if (isGame) {
                            val p1 = state.players.getOrNull(0)
                            val p2 = state.players.getOrNull(1)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 16.dp, vertical = 10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = if (state.isSolo) "SCORE" else (p1?.name ?: "P1").uppercase(),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.primary,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    Text(
                                        text = (p1?.points ?: 0).coerceAtLeast(0).toString().padStart(5, '0'),
                                        style = MaterialTheme.typography.titleMedium,
                                        color = MaterialTheme.colorScheme.onSurface,
                                    )
                                }
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        text = if (state.isSolo) "CHAIN" else "RND",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                    Text(
                                        text = state.round.toString().padStart(2, '0'),
                                        style = MaterialTheme.typography.titleMedium,
                                        color = WordDuelWarn,
                                    )
                                }
                                Column(
                                    modifier = Modifier.weight(1f),
                                    horizontalAlignment = Alignment.End,
                                ) {
                                    Text(
                                        text = if (state.isSolo) "HI-SCORE" else (p2?.name ?: "P2").uppercase(),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.tertiary,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    Text(
                                        text = (if (state.isSolo) state.pbScore else (p2?.points ?: 0))
                                            .coerceAtLeast(0)
                                            .toString()
                                            .padStart(5, '0'),
                                        style = MaterialTheme.typography.titleMedium,
                                        color = MaterialTheme.colorScheme.onSurface,
                                    )
                                }
                            }
                        } else {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 16.dp, vertical = 12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = "WORDDUEL",
                                    style = MaterialTheme.typography.titleLarge,
                                    color = MaterialTheme.colorScheme.primary,
                                    maxLines = 1,
                                    softWrap = false,
                                    modifier = Modifier.clickable { rulesOpen = false },
                                )
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = "RULES",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (rulesOpen) WordDuelWarn else MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.clickable { rulesOpen = !rulesOpen },
                                    )
                                    Text(
                                        text = "THEME",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.clickable { themeSheetOpen = true },
                                    )
                                    Icon(
                                        imageVector = if (state.muted) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                                        contentDescription = if (state.muted) "Unmute" else "Mute",
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier
                                            .size(19.dp)
                                            .clickable { viewModel.toggleMute() },
                                    )
                                    Text(
                                        text = "ABOUT",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.clickable { aboutOpen = true },
                                    )
                                }
                            }
                        }
                        CheckerStripe()
                    }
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
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(MaterialTheme.colorScheme.errorContainer)
                                .padding(horizontal = 16.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.WifiOff,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onErrorContainer,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = if (state.reconnecting) {
                                    "  CONNECTION LOST — RECONNECTING..."
                                } else {
                                    "  CONNECTING TO GAME SERVER..."
                                },
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onErrorContainer,
                            )
                        }
                    }

                    val targetKey = if (rulesOpen) "RULES" else state.screen.name
                    AnimatedContent(
                        targetState = targetKey,
                        modifier = Modifier.weight(1f),
                        transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(140)) },
                        label = "screenFade",
                    ) { key ->
                        when (key) {
                            "RULES" -> Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState())
                                    .padding(horizontal = 20.dp, vertical = 20.dp),
                            ) {
                                RulesView(onBack = { rulesOpen = false })
                            }

                            Screen.LOBBY.name -> LobbyScreen(
                                connected = state.connected,
                                savedName = state.savedName,
                                pbScore = state.pbScore,
                                pbChain = state.pbChain,
                                deepLinkRoomCode = state.deepLinkRoomCode,
                                onOpenRules = { rulesOpen = true },
                                onStartSolo = viewModel::startSolo,
                                onCreateRoom = viewModel::createRoom,
                                onJoinRoom = viewModel::joinRoom,
                            )

                            Screen.WAITING.name -> Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState())
                                    .padding(horizontal = 20.dp, vertical = 24.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                WaitingScreen(
                                    roomCode = state.roomCode,
                                    mode = state.mode,
                                    turnSeconds = state.turnSeconds,
                                    gameDuration = state.gameDuration,
                                    onCancel = viewModel::leaveRoom,
                                )
                            }

                            Screen.GAME.name -> Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState())
                                    .padding(horizontal = 20.dp, vertical = 16.dp),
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

                            else -> Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState())
                                    .padding(horizontal = 20.dp, vertical = 24.dp),
                                contentAlignment = Alignment.Center,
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
            containerColor = MaterialTheme.colorScheme.surfaceContainer,
            shape = RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Text(
                    text = "ARCADE THEME",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.primary,
                )
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    ARCADE_CHOICES.forEach { choice ->
                        val selected = (choice.darkOverride == false && state.darkMode == false) ||
                            (choice.darkOverride == true && state.darkMode != false &&
                                (state.themeSeed == choice.seed ||
                                    (choice.seed == ThemeSeed.AMBER && state.themeSeed !in listOf(ThemeSeed.TEAL, ThemeSeed.INDIGO, ThemeSeed.CRIMSON))))
                        Surface(
                            onClick = {
                                viewModel.selectThemeSeed(choice.seed)
                                val currentlyDark = state.darkMode != false
                                if (choice.darkOverride != null && currentlyDark != choice.darkOverride) {
                                    viewModel.toggleDarkMode(currentlyDark)
                                }
                                themeSheetOpen = false
                            },
                            shape = RoundedCornerShape(4.dp),
                            color = if (selected) {
                                MaterialTheme.colorScheme.primary
                            } else {
                                MaterialTheme.colorScheme.surfaceContainerHighest
                            },
                            contentColor = if (selected) {
                                MaterialTheme.colorScheme.onPrimary
                            } else {
                                MaterialTheme.colorScheme.onSurface
                            },
                            border = BorderStroke(2.dp, MaterialTheme.colorScheme.outlineVariant),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(12.dp)
                                        .background(choice.swatch, RoundedCornerShape(2.dp)),
                                )
                                Text(
                                    text = choice.label.uppercase(),
                                    style = MaterialTheme.typography.labelLarge,
                                )
                            }
                        }
                    }
                }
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
