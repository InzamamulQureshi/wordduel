package com.wordduel.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.wordduel.app.data.GameMode
import com.wordduel.app.data.GameUiState
import com.wordduel.app.ui.components.WordLogCard
import kotlinx.coroutines.delay
import kotlin.math.ceil

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun GameScreen(
    state: GameUiState,
    onSubmitWord: (String) -> Unit,
    onGiveUp: () -> Unit,
    onRequestEndGame: () -> Unit,
    onAcceptEndGame: () -> Unit,
    onDeclineEndGame: () -> Unit,
    onClearPenaltyFlash: () -> Unit,
    onLowTimeTick: () -> Unit,
) {
    var wordInput by remember { mutableStateOf("") }
    var showGiveUpConfirm by remember { mutableStateOf(false) }
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    var lastTickSec by remember { mutableStateOf<Int?>(null) }
    val haptics = LocalHapticFeedback.current

    val isMyTurn = state.isSolo || state.currentPlayer == state.myPlayerId

    LaunchedEffect(state.turnEndsAt, state.gameEndsAt) {
        if (state.turnEndsAt == null && state.gameEndsAt == null) return@LaunchedEffect
        while (true) {
            now = System.currentTimeMillis()
            delay(100)
        }
    }

    LaunchedEffect(state.penaltyFlash) {
        if (state.penaltyFlash.isNotEmpty()) {
            haptics.performHapticFeedback(HapticFeedbackType.LongPress)
            delay(3000)
            onClearPenaltyFlash()
        }
    }

    LaunchedEffect(state.wordError) {
        if (state.wordError.isNotEmpty()) {
            haptics.performHapticFeedback(HapticFeedbackType.LongPress)
        }
    }

    val turnRemainingMs = state.turnEndsAt?.let { (it - now).coerceAtLeast(0L) } ?: 0L
    val turnRemainingSec = ceil(turnRemainingMs / 1000.0).toInt()
    val turnFraction = if (state.turnSeconds > 0 && state.turnEndsAt != null) {
        (turnRemainingMs.toFloat() / (state.turnSeconds * 1000f)).coerceIn(0f, 1f)
    } else {
        1f
    }
    val isLowTurn = state.turnSeconds > 0 && turnRemainingSec in 1..5
    val smoothTurnFraction by animateFloatAsState(
        targetValue = turnFraction,
        animationSpec = tween(durationMillis = 100, easing = LinearEasing),
        label = "turnProgress",
    )

    LaunchedEffect(isMyTurn, turnRemainingSec, state.turnEndsAt) {
        if (isMyTurn && state.turnSeconds > 0 && state.turnEndsAt != null && turnRemainingSec in 1..5) {
            if (lastTickSec != turnRemainingSec) {
                lastTickSec = turnRemainingSec
                onLowTimeTick()
            }
        }
    }

    val gameRemainingSec = state.gameEndsAt?.let { ceil(((it - now).coerceAtLeast(0L)) / 1000.0).toInt() } ?: 0
    val gameFraction = if (state.gameDuration > 0 && state.gameEndsAt != null) {
        ((state.gameEndsAt - now).coerceAtLeast(0L).toFloat() / (state.gameDuration * 1000f)).coerceIn(0f, 1f)
    } else {
        1f
    }

    val submitAction = {
        if (isMyTurn) {
            val clean = wordInput.trim().lowercase()
            if (clean.isEmpty()) {
                showGiveUpConfirm = true
            } else {
                onSubmitWord(clean)
                wordInput = ""
            }
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // Match Clock (Multiplayer)
        if (!state.isSolo && state.gameEndsAt != null) {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Timer,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Text(
                                text = "Match Time Left",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        val mins = gameRemainingSec / 60
                        val secs = (gameRemainingSec % 60).toString().padStart(2, '0')
                        Text(
                            text = "$mins:$secs",
                            style = MaterialTheme.typography.labelLarge.copy(fontFamily = FontFamily.Monospace),
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    LinearProgressIndicator(
                        progress = { gameFraction },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp),
                    )
                }
            }
        }

        // Turn Timer
        if (state.turnSeconds > 0) {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "TURN TIMER",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            text = "${turnRemainingSec}s",
                            style = MaterialTheme.typography.titleMedium.copy(fontFamily = FontFamily.Monospace),
                            fontWeight = FontWeight.ExtraBold,
                            color = if (isLowTurn) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    LinearProgressIndicator(
                        progress = { smoothTurnFraction },
                        color = if (isLowTurn) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                        trackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp),
                    )
                }
            }
        }

        // Scoreboard
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (state.isSolo) {
                ScoreCard(
                    name = state.players.firstOrNull()?.name ?: "Player",
                    score = state.players.firstOrNull()?.points ?: 0,
                    active = true,
                    useTertiary = false,
                    modifier = Modifier.weight(1f),
                )
                RoundBadge(number = state.round, label = "CHAIN")
                ScoreCard(
                    name = "Best",
                    score = state.pbScore,
                    active = false,
                    useTertiary = false,
                    modifier = Modifier.weight(1f),
                )
            } else {
                val p1 = state.players.getOrNull(0)
                val p2 = state.players.getOrNull(1)
                ScoreCard(
                    name = (p1?.name ?: "P1") + if (p1?.id == state.myPlayerId) " (You)" else "",
                    score = p1?.points ?: 0,
                    active = p1 != null && state.currentPlayer == p1.id,
                    useTertiary = false,
                    modifier = Modifier.weight(1f),
                )
                RoundBadge(number = state.round, label = "RND")
                ScoreCard(
                    name = (p2?.name ?: "P2") + if (p2?.id == state.myPlayerId) " (You)" else "",
                    score = p2?.points ?: 0,
                    active = p2 != null && state.currentPlayer == p2.id,
                    useTertiary = true,
                    modifier = Modifier.weight(1f),
                )
            }
        }

        // Opponent disconnect notice
        AnimatedVisibility(visible = state.opponentConnectionNotice != null) {
            state.opponentConnectionNotice?.let { notice ->
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.tertiaryContainer,
                    contentColor = MaterialTheme.colorScheme.onTertiaryContainer,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text(
                        text = notice,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    )
                }
            }
        }

        // Last Word Info Card
        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow),
            modifier = Modifier
                .fillMaxWidth()
                .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow)),
        ) {
            AnimatedContent(
                targetState = state.lastWord,
                transitionSpec = { fadeIn() togetherWith fadeOut() },
                label = "lastWordTransition",
            ) { lastWord ->
            if (lastWord.isNotEmpty()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "LAST WORD",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            text = lastWord.uppercase(),
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.ExtraBold,
                        )
                        if (state.lastDefinition.isNotEmpty()) {
                            Spacer(Modifier.height(2.dp))
                            Text(
                                text = state.lastDefinition,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.primaryContainer,
                        contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                        modifier = Modifier.size(62.dp),
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                        ) {
                            Text(
                                text = "START",
                                style = MaterialTheme.typography.labelSmall,
                            )
                            Text(
                                text = state.expectedStart.uppercase(),
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.ExtraBold,
                            )
                        }
                    }
                }
            } else {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "First word — enter any real English word!",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            }
        }

        // Word Input Card
        val activeName = state.players.firstOrNull { it.id == state.currentPlayer }?.name ?: "opponent"
        Card(
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
            border = if (isMyTurn) BorderStroke(2.dp, MaterialTheme.colorScheme.primary) else null,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (isMyTurn) {
                            MaterialTheme.colorScheme.primary
                        } else {
                            MaterialTheme.colorScheme.surfaceContainerHighest
                        },
                        contentColor = if (isMyTurn) {
                            MaterialTheme.colorScheme.onPrimary
                        } else {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        },
                    ) {
                        Text(
                            text = when {
                                state.isSolo -> "Word #${state.round}"
                                isMyTurn -> "Your Turn"
                                else -> "Waiting for $activeName..."
                            },
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                        )
                    }

                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (state.mode == GameMode.ELIMINATION) {
                            MaterialTheme.colorScheme.errorContainer
                        } else {
                            MaterialTheme.colorScheme.secondaryContainer
                        },
                        contentColor = if (state.mode == GameMode.ELIMINATION) {
                            MaterialTheme.colorScheme.onErrorContainer
                        } else {
                            MaterialTheme.colorScheme.onSecondaryContainer
                        },
                    ) {
                        Text(
                            text = state.mode.label.uppercase(),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        )
                    }
                }

                AnimatedVisibility(visible = state.penaltyFlash.isNotEmpty()) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        contentColor = MaterialTheme.colorScheme.onErrorContainer,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = state.penaltyFlash,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(10.dp),
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    OutlinedTextField(
                        value = wordInput,
                        onValueChange = { if (it.length <= 30) wordInput = it },
                        enabled = isMyTurn,
                        singleLine = true,
                        placeholder = {
                            Text(
                                if (state.expectedStart.isNotEmpty()) {
                                    "Starts with \"${state.expectedStart.uppercase()}\"..."
                                } else {
                                    "Type a word..."
                                },
                            )
                        },
                        shape = RoundedCornerShape(18.dp),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                        keyboardActions = KeyboardActions(onSend = { submitAction() }),
                        modifier = Modifier.weight(1f),
                    )

                    Button(
                        onClick = submitAction,
                        enabled = isMyTurn,
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier.height(56.dp),
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.Send,
                            contentDescription = "Submit word",
                        )
                    }
                }

                if (state.wordError.isNotEmpty()) {
                    Text(
                        text = state.wordError,
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.error,
                    )
                }
            }
        }

        WordLogCard(title = "Words Played", entries = state.wordLog)

        FlowRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (!state.isSolo) {
                FilledTonalButton(
                    onClick = onRequestEndGame,
                    shape = RoundedCornerShape(50),
                ) {
                    Text("Request End Match")
                }
                Spacer(Modifier.width(10.dp))
            }

            Button(
                onClick = { showGiveUpConfirm = true },
                shape = RoundedCornerShape(50),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer,
                    contentColor = MaterialTheme.colorScheme.onErrorContainer,
                ),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Flag,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                )
                Spacer(Modifier.width(6.dp))
                Text(if (state.isSolo) "End Run" else "Give Up")
            }
        }
    }

    if (showGiveUpConfirm) {
        AlertDialog(
            onDismissRequest = { showGiveUpConfirm = false },
            title = { Text(if (state.isSolo) "End Solo Run?" else "Give Up Match?") },
            text = {
                Text(
                    if (state.isSolo) {
                        "Your current word chain will finish and your score will be recorded."
                    } else {
                        "Giving up forfeits the current match to your opponent."
                    },
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showGiveUpConfirm = false
                        onGiveUp()
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.errorContainer,
                        contentColor = MaterialTheme.colorScheme.onErrorContainer,
                    ),
                ) {
                    Text(if (state.isSolo) "End Run" else "Give Up")
                }
            },
            dismissButton = {
                TextButton(onClick = { showGiveUpConfirm = false }) {
                    Text("Cancel")
                }
            },
        )
    }

    state.endGameRequestFrom?.let { requester ->
        AlertDialog(
            onDismissRequest = onDeclineEndGame,
            title = { Text("End Match Early?") },
            text = {
                Text("$requester wants to end the game now. Winner will be decided by current score.")
            },
            confirmButton = {
                Button(onClick = onAcceptEndGame) {
                    Text("Accept")
                }
            },
            dismissButton = {
                TextButton(onClick = onDeclineEndGame) {
                    Text("Decline")
                }
            },
        )
    }
}

@Composable
private fun ScoreCard(
    name: String,
    score: Int,
    active: Boolean,
    useTertiary: Boolean,
    modifier: Modifier = Modifier,
) {
    val containerColor by animateColorAsState(
        targetValue = when {
            active && useTertiary -> MaterialTheme.colorScheme.tertiaryContainer
            active -> MaterialTheme.colorScheme.primaryContainer
            else -> MaterialTheme.colorScheme.surfaceContainer
        },
        label = "scoreCardBg",
    )
    val contentColor by animateColorAsState(
        targetValue = when {
            active && useTertiary -> MaterialTheme.colorScheme.onTertiaryContainer
            active -> MaterialTheme.colorScheme.onPrimaryContainer
            else -> MaterialTheme.colorScheme.onSurface
        },
        label = "scoreCardFg",
    )
    val borderColor = if (useTertiary) {
        MaterialTheme.colorScheme.tertiary
    } else {
        MaterialTheme.colorScheme.primary
    }

    Card(
        modifier = modifier,
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(
            containerColor = containerColor,
            contentColor = contentColor,
        ),
        border = if (active) BorderStroke(2.dp, borderColor) else null,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = name,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = score.toString(),
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.ExtraBold,
            )
        }
    }
}

@Composable
private fun RoundBadge(number: Int, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = number.toString(),
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.ExtraBold,
            color = MaterialTheme.colorScheme.primary,
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}
