package com.wordduel.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.interaction.MutableInteractionSource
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
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.wordduel.app.data.GameMode
import com.wordduel.app.data.GameUiState
import com.wordduel.app.ui.components.AnimatedCounterText
import com.wordduel.app.ui.components.WordLogCard
import com.wordduel.app.ui.components.pressScale
import com.wordduel.app.ui.components.rememberShakeTranslationX
import com.wordduel.app.ui.theme.WordDuelDanger
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelOnGo
import com.wordduel.app.ui.theme.WordDuelWarn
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
        lastTickSec = null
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

    val shakeX = rememberShakeTranslationX(state.wordError.ifEmpty { state.penaltyFlash })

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
    val timerColor by animateColorAsState(
        targetValue = when {
            turnFraction <= 0.25f || isLowTurn -> WordDuelDanger
            turnFraction <= 0.50f -> WordDuelWarn
            else -> WordDuelGo
        },
        animationSpec = tween(durationMillis = 220),
        label = "timerColor",
    )

    val pulseTransition = rememberInfiniteTransition(label = "lowTurnPulse")
    val lowTurnAlpha by pulseTransition.animateFloat(
        initialValue = 1f,
        targetValue = 0.45f,
        animationSpec = infiniteRepeatable(
            animation = tween(420, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "lowTurnAlpha",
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
    val smoothGameFraction by animateFloatAsState(
        targetValue = gameFraction,
        animationSpec = tween(durationMillis = 100, easing = LinearEasing),
        label = "gameProgress",
    )

    // Bounce scale when expected starting letter changes
    val startTileScale = remember { Animatable(1f) }
    LaunchedEffect(state.expectedStart, state.round) {
        if (state.expectedStart.isNotEmpty()) {
            startTileScale.snapTo(1.18f)
            startTileScale.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioMediumBouncy,
                    stiffness = Spring.StiffnessMedium,
                ),
            )
        }
    }

    // Floating +pts burst badge & green acceptance flash when a new word lands
    var lastLogCount by remember { mutableIntStateOf(state.wordLog.size) }
    var burstText by remember { mutableStateOf("") }
    val burstProgress = remember { Animatable(1f) }
    val acceptFlashAlpha = remember { Animatable(0f) }

    LaunchedEffect(state.wordLog.size) {
        val currentSize = state.wordLog.size
        if (currentSize > lastLogCount) {
            val latest = state.wordLog.lastOrNull()
            if (latest != null) {
                val praise = when {
                    latest.pts >= 7 -> " HUGE!"
                    latest.pts >= 4 -> " NICE!"
                    latest.pts >= 3 -> " GOOD!"
                    else -> ""
                }
                burstText = "+${latest.pts}$praise"
                burstProgress.snapTo(0f)
                acceptFlashAlpha.snapTo(0.85f)
                acceptFlashAlpha.animateTo(0f, tween(durationMillis = 620))
            }
        }
        lastLogCount = currentSize
    }

    LaunchedEffect(burstText, state.wordLog.size) {
        if (burstText.isNotEmpty()) {
            burstProgress.snapTo(0f)
            burstProgress.animateTo(1f, tween(durationMillis = 950, easing = FastOutSlowInEasing))
        }
    }

    val turnBannerPulse by pulseTransition.animateFloat(
        initialValue = 0.6f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "turnBannerPulse",
    )

    val submitAction = {
        if (isMyTurn) {
            val clean = wordInput.trim().lowercase()
            if (clean.isEmpty()) {
                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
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
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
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
                            color = WordDuelWarn,
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    ArcadeSegmentedBar(
                        progress = smoothGameFraction,
                        fillColor = WordDuelWarn,
                        trackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(9.dp),
                    )
                }
            }
        }

        // Turn Timer
        if (state.turnSeconds > 0) {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                border = BorderStroke(
                    width = if (isLowTurn) 1.5.dp else 1.dp,
                    color = if (isLowTurn) {
                        WordDuelDanger.copy(alpha = lowTurnAlpha)
                    } else {
                        MaterialTheme.colorScheme.outlineVariant
                    },
                ),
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
                            color = if (isLowTurn) WordDuelDanger else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            text = "${turnRemainingSec}s",
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontFamily = FontFamily.Monospace,
                                shadow = Shadow(
                                    color = timerColor.copy(alpha = 0.5f),
                                    offset = Offset.Zero,
                                    blurRadius = 12f,
                                ),
                            ),
                            fontWeight = FontWeight.ExtraBold,
                            color = timerColor,
                            modifier = Modifier.alpha(if (isLowTurn) lowTurnAlpha else 1f),
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    ArcadeSegmentedBar(
                        progress = smoothTurnFraction,
                        fillColor = timerColor,
                        trackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(12.dp),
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
        AnimatedVisibility(
            visible = state.opponentConnectionNotice != null,
            enter = expandVertically() + fadeIn(),
            exit = shrinkVertically() + fadeOut(),
        ) {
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

        // Spotlight YOUR TURN banner (Multiplayer)
        AnimatedVisibility(
            visible = isMyTurn && !state.isSolo,
            enter = expandVertically(spring(stiffness = Spring.StiffnessMediumLow)) + fadeIn(),
            exit = shrinkVertically() + fadeOut(),
        ) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = WordDuelWarn.copy(alpha = 0.14f + 0.06f * turnBannerPulse),
                border = BorderStroke(1.5.dp, WordDuelWarn.copy(alpha = 0.55f + 0.35f * turnBannerPulse)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Bolt,
                        contentDescription = null,
                        tint = WordDuelWarn,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "YOUR TURN!",
                        style = MaterialTheme.typography.labelLarge.copy(
                            shadow = Shadow(
                                color = WordDuelWarn.copy(alpha = 0.45f),
                                offset = Offset.Zero,
                                blurRadius = 10f,
                            ),
                        ),
                        fontWeight = FontWeight.ExtraBold,
                        color = WordDuelWarn,
                    )
                }
            }
        }

        // Last Word Info Card with green acceptance flash & floating +pts burst
        val lastWordBorder = if (acceptFlashAlpha.value > 0.02f) {
            WordDuelGo.copy(alpha = acceptFlashAlpha.value)
        } else {
            MaterialTheme.colorScheme.outlineVariant
        }
        Box(modifier = Modifier.fillMaxWidth()) {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow),
                border = BorderStroke(
                    width = if (acceptFlashAlpha.value > 0.02f) 2.dp else 1.dp,
                    color = lastWordBorder,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow)),
            ) {
                AnimatedContent(
                    targetState = state.lastWord,
                    transitionSpec = {
                        (fadeIn(tween(200)) + scaleIn(initialScale = 0.96f)) togetherWith fadeOut(tween(150))
                    },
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
                                val upper = lastWord.uppercase()
                                val highlightedWord = buildAnnotatedString {
                                    if (upper.length > 1) {
                                        append(upper.dropLast(1))
                                    }
                                    withStyle(
                                        SpanStyle(
                                            color = WordDuelWarn,
                                            shadow = Shadow(
                                                color = WordDuelWarn.copy(alpha = 0.6f),
                                                offset = Offset.Zero,
                                                blurRadius = 12f,
                                            ),
                                        ),
                                    ) {
                                        append(upper.last().toString())
                                    }
                                }
                                Text(
                                    text = highlightedWord,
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
                                border = BorderStroke(1.5.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.55f)),
                                modifier = Modifier
                                    .size(62.dp)
                                    .graphicsLayer {
                                        scaleX = startTileScale.value
                                        scaleY = startTileScale.value
                                    },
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

            // Floating score burst badge
            if (burstText.isNotEmpty() && burstProgress.value < 0.99f) {
                val t = burstProgress.value
                val alpha = if (t < 0.2f) t / 0.2f else ((1f - t) / 0.8f).coerceIn(0f, 1f)
                Surface(
                    shape = RoundedCornerShape(50),
                    color = WordDuelGo,
                    contentColor = WordDuelOnGo,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(end = 16.dp)
                        .graphicsLayer {
                            translationY = -12f - 54f * t
                            this.alpha = alpha
                            val s = 0.85f + 0.25f * (1f - kotlin.math.abs(t - 0.25f))
                            scaleX = s
                            scaleY = s
                        },
                ) {
                    Text(
                        text = burstText,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    )
                }
            }
        }

        // Word Input Card
        val activeName = state.players.firstOrNull { it.id == state.currentPlayer }?.name ?: "opponent"
        val inputCardBorder by animateColorAsState(
            targetValue = if (isMyTurn) {
                MaterialTheme.colorScheme.primary
            } else {
                MaterialTheme.colorScheme.outlineVariant
            },
            label = "inputCardBorder",
        )
        val turnPillBg by animateColorAsState(
            targetValue = if (isMyTurn) {
                MaterialTheme.colorScheme.primary
            } else {
                MaterialTheme.colorScheme.surfaceContainerHighest
            },
            label = "turnPillBg",
        )
        val turnPillFg by animateColorAsState(
            targetValue = if (isMyTurn) {
                MaterialTheme.colorScheme.onPrimary
            } else {
                MaterialTheme.colorScheme.onSurfaceVariant
            },
            label = "turnPillFg",
        )

        Card(
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
            border = BorderStroke(if (isMyTurn) 2.dp else 1.dp, inputCardBorder),
            modifier = Modifier
                .fillMaxWidth()
                .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow)),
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
                        color = turnPillBg,
                        contentColor = turnPillFg,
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

                AnimatedVisibility(
                    visible = state.penaltyFlash.isNotEmpty(),
                    enter = expandVertically() + fadeIn(),
                    exit = shrinkVertically() + fadeOut(),
                ) {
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

                val submitInteraction = remember { MutableInteractionSource() }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .graphicsLayer { translationX = shakeX },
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
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                            unfocusedContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                            disabledContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest.copy(alpha = 0.45f),
                            focusedBorderColor = MaterialTheme.colorScheme.primary,
                            unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant,
                            disabledBorderColor = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f),
                        ),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                        keyboardActions = KeyboardActions(onSend = { submitAction() }),
                        modifier = Modifier.weight(1f),
                    )

                    Button(
                        onClick = submitAction,
                        enabled = isMyTurn,
                        interactionSource = submitInteraction,
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = WordDuelGo,
                            contentColor = WordDuelOnGo,
                            disabledContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                            disabledContentColor = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f),
                        ),
                        modifier = Modifier
                            .height(56.dp)
                            .pressScale(submitInteraction),
                    ) {
                        Text(
                            text = "GO",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.ExtraBold,
                        )
                        Spacer(Modifier.width(4.dp))
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.Send,
                            contentDescription = "Submit word",
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }

                AnimatedVisibility(
                    visible = state.wordError.isNotEmpty(),
                    enter = expandVertically() + fadeIn(),
                    exit = shrinkVertically() + fadeOut(),
                ) {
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
                val endInteraction = remember { MutableInteractionSource() }
                FilledTonalButton(
                    onClick = onRequestEndGame,
                    interactionSource = endInteraction,
                    shape = RoundedCornerShape(50),
                    modifier = Modifier.pressScale(endInteraction),
                ) {
                    Text("Request End Match")
                }
                Spacer(Modifier.width(10.dp))
            }

            val giveUpInteraction = remember { MutableInteractionSource() }
            Button(
                onClick = { showGiveUpConfirm = true },
                interactionSource = giveUpInteraction,
                shape = RoundedCornerShape(50),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer,
                    contentColor = MaterialTheme.colorScheme.onErrorContainer,
                ),
                modifier = Modifier.pressScale(giveUpInteraction),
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
    val borderColor by animateColorAsState(
        targetValue = when {
            active && useTertiary -> MaterialTheme.colorScheme.tertiary
            active -> MaterialTheme.colorScheme.primary
            else -> MaterialTheme.colorScheme.outlineVariant
        },
        label = "scoreCardBorder",
    )

    val popScale = remember { Animatable(1f) }
    var previousScore by remember { mutableIntStateOf(score) }
    LaunchedEffect(score) {
        if (score != previousScore) {
            previousScore = score
            popScale.snapTo(1.08f)
            popScale.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioMediumBouncy,
                    stiffness = Spring.StiffnessMedium,
                ),
            )
        }
    }

    Card(
        modifier = modifier.graphicsLayer {
            scaleX = popScale.value
            scaleY = popScale.value
        },
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(
            containerColor = containerColor,
            contentColor = contentColor,
        ),
        border = BorderStroke(if (active) 2.dp else 1.dp, borderColor),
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
            AnimatedCounterText(
                count = score,
                style = MaterialTheme.typography.headlineMedium,
                color = contentColor,
            )
        }
    }
}

@Composable
private fun RoundBadge(number: Int, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        AnimatedCounterText(
            count = number,
            style = MaterialTheme.typography.titleLarge,
            color = MaterialTheme.colorScheme.primary,
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/** Segmented retro-arcade energy bar matching .wd-arcade-bar on web. */
@Composable
private fun ArcadeSegmentedBar(
    progress: Float,
    fillColor: Color,
    trackColor: Color,
    modifier: Modifier = Modifier,
) {
    val clamped = progress.coerceIn(0f, 1f)
    val dividerColor = Color.Black.copy(alpha = 0.30f)
    Canvas(modifier = modifier.clip(RoundedCornerShape(4.dp))) {
        val corner = CornerRadius(4.dp.toPx(), 4.dp.toPx())
        drawRoundRect(color = trackColor, size = size, cornerRadius = corner)
        if (clamped > 0f) {
            drawRoundRect(
                color = fillColor,
                size = Size(size.width * clamped, size.height),
                cornerRadius = corner,
            )
        }
        val segmentStep = 10.dp.toPx()
        val gap = 2.dp.toPx()
        var x = segmentStep
        while (x < size.width) {
            drawRect(
                color = dividerColor,
                topLeft = Offset(x, 0f),
                size = Size(gap, size.height),
            )
            x += segmentStep
        }
    }
}
