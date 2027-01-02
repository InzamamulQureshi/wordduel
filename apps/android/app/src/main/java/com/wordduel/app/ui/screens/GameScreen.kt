package com.wordduel.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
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
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.data.GameUiState
import com.wordduel.app.ui.components.WordLogCard
import com.wordduel.app.ui.components.arcadeBlink
import com.wordduel.app.ui.components.pressScale
import com.wordduel.app.ui.components.rememberShakeTranslationX
import com.wordduel.app.ui.theme.WordDuelDanger
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelOnGo
import com.wordduel.app.ui.theme.WordDuelWarn
import kotlinx.coroutines.delay
import kotlin.math.abs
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
    var emptySubmitTick by remember { mutableIntStateOf(0) }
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

    val shakeKey: Any = when {
        state.wordError.isNotEmpty() -> state.wordError
        state.penaltyFlash.isNotEmpty() -> state.penaltyFlash
        emptySubmitTick > 0 -> "empty-$emptySubmitTick"
        else -> ""
    }
    val shakeX = rememberShakeTranslationX(shakeKey)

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
        animationSpec = tween(durationMillis = 200),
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

    // Bounce scale on final highlighted letter when a new word lands
    val endLetterBounce = remember { Animatable(1f) }
    LaunchedEffect(state.expectedStart, state.round) {
        if (state.expectedStart.isNotEmpty()) {
            endLetterBounce.snapTo(1.24f)
            endLetterBounce.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioMediumBouncy,
                    stiffness = Spring.StiffnessMedium,
                ),
            )
        }
    }

    // Floating +pts burst & brief green acceptance flash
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
                acceptFlashAlpha.snapTo(0.28f)
                acceptFlashAlpha.animateTo(0f, tween(durationMillis = 460))
            }
        }
        lastLogCount = currentSize
    }

    LaunchedEffect(burstText, state.wordLog.size) {
        if (burstText.isNotEmpty()) {
            burstProgress.snapTo(0f)
            burstProgress.animateTo(1f, tween(durationMillis = 960, easing = FastOutSlowInEasing))
        }
    }

    val activeName = state.players.firstOrNull { it.id == state.currentPlayer }?.name ?: "OPPONENT"

    val submitAction = {
        if (isMyTurn) {
            val clean = wordInput.trim().lowercase()
            if (clean.isEmpty()) {
                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                emptySubmitTick += 1
            } else {
                onSubmitWord(clean)
                wordInput = ""
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        // Turn status + segmented timer + optional match clock directly on open floor
        if (state.turnSeconds > 0 || (!state.isSolo && state.gameEndsAt != null)) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = when {
                            state.isSolo -> "WORD #${state.round}"
                            isMyTurn -> "▶ YOUR TURN"
                            else -> "WAITING: ${activeName.uppercase()}"
                        },
                        style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 1.6.sp),
                        color = if (isMyTurn) WordDuelWarn else MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier
                            .weight(1f)
                            .then(if (isMyTurn && !state.isSolo) Modifier.arcadeBlink() else Modifier),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        if (!state.isSolo && state.gameEndsAt != null) {
                            val mins = gameRemainingSec / 60
                            val secs = (gameRemainingSec % 60).toString().padStart(2, '0')
                            Text(
                                text = "CLOCK $mins:$secs",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        if (state.turnSeconds > 0) {
                            Text(
                                text = "TIME ${turnRemainingSec.toString().padStart(2, '0')}",
                                style = MaterialTheme.typography.labelLarge,
                                color = timerColor,
                                modifier = Modifier.alpha(if (isLowTurn) lowTurnAlpha else 1f),
                            )
                        }
                    }
                }

                if (state.turnSeconds > 0) {
                    ArcadeSegmentedBar(
                        progress = smoothTurnFraction,
                        fillColor = timerColor,
                        trackColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                        borderColor = MaterialTheme.colorScheme.outlineVariant,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(16.dp),
                    )
                }

                if (!state.isSolo && state.gameEndsAt != null) {
                    ArcadeSegmentedBar(
                        progress = smoothGameFraction,
                        fillColor = WordDuelWarn,
                        trackColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                        borderColor = null,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp),
                    )
                }
            }
        }

        // Disconnect grace notice
        AnimatedVisibility(
            visible = state.opponentConnectionNotice != null,
            enter = fadeIn(),
            exit = fadeOut(),
        ) {
            state.opponentConnectionNotice?.let { notice ->
                Text(
                    text = notice.uppercase(),
                    style = MaterialTheme.typography.labelLarge,
                    color = WordDuelWarn,
                    textAlign = TextAlign.Center,
                )
            }
        }

        // Open Stage: Giant Last Word + underlined bouncing final letter + +pts burst
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(WordDuelGo.copy(alpha = acceptFlashAlpha.value))
                .padding(vertical = 12.dp),
            contentAlignment = Alignment.Center,
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                if (state.lastWord.isNotEmpty()) {
                    Text(
                        text = "LAST WORD • ${state.mode.label.uppercase()}",
                        style = MaterialTheme.typography.labelMedium.copy(letterSpacing = 2.5.sp),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    val upper = state.lastWord.uppercase()
                    val prefix = if (upper.length > 1) upper.dropLast(1) else ""
                    val endChar = upper.last().toString()
                    val shadowStyle = Shadow(
                        color = Color.Black.copy(alpha = 0.45f),
                        offset = Offset(0f, 4f),
                        blurRadius = 0f,
                    )
                    Row(
                        verticalAlignment = Alignment.Bottom,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        if (prefix.isNotEmpty()) {
                            Text(
                                text = prefix,
                                style = MaterialTheme.typography.displayLarge.copy(
                                    fontSize = 52.sp,
                                    lineHeight = 54.sp,
                                    letterSpacing = 4.sp,
                                    shadow = shadowStyle,
                                ),
                                color = MaterialTheme.colorScheme.onSurface,
                                maxLines = 1,
                            )
                        }
                        Text(
                            text = endChar,
                            style = MaterialTheme.typography.displayLarge.copy(
                                fontSize = 52.sp,
                                lineHeight = 54.sp,
                                letterSpacing = 4.sp,
                                shadow = shadowStyle,
                            ),
                            color = WordDuelWarn,
                            textDecoration = TextDecoration.Underline,
                            modifier = Modifier.graphicsLayer {
                                scaleX = endLetterBounce.value
                                scaleY = endLetterBounce.value
                            },
                        )
                    }

                    if (state.lastDefinition.isNotEmpty()) {
                        Text(
                            text = state.lastDefinition,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(horizontal = 12.dp),
                        )
                    }
                } else {
                    Text(
                        text = state.mode.label.uppercase(),
                        style = MaterialTheme.typography.labelMedium.copy(letterSpacing = 2.5.sp),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        text = "ENTER ANY ENGLISH WORD",
                        style = MaterialTheme.typography.headlineSmall.copy(letterSpacing = 1.5.sp),
                        color = MaterialTheme.colorScheme.onSurface,
                        textAlign = TextAlign.Center,
                    )
                }
            }

            if (burstText.isNotEmpty() && burstProgress.value < 0.99f) {
                val t = burstProgress.value
                val alpha = if (t < 0.2f) t / 0.2f else ((1f - t) / 0.8f).coerceIn(0f, 1f)
                Text(
                    text = burstText,
                    style = MaterialTheme.typography.titleLarge.copy(
                        letterSpacing = 1.5.sp,
                        shadow = Shadow(
                            color = Color.Black,
                            offset = Offset(0f, 2f),
                            blurRadius = 0f,
                        ),
                    ),
                    color = WordDuelGo,
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .graphicsLayer {
                            translationY = -10f - 54f * t
                            this.alpha = alpha
                            val s = 0.9f + 0.2f * (1f - abs(t - 0.25f))
                            scaleX = s
                            scaleY = s
                        },
                )
            }
        }

        if (state.penaltyFlash.isNotEmpty()) {
            Text(
                text = state.penaltyFlash.uppercase(),
                style = MaterialTheme.typography.bodyLarge.copy(letterSpacing = 1.sp),
                color = WordDuelDanger,
                textAlign = TextAlign.Center,
            )
        }

        // Underline Word Input + Chunky Emerald GO Button
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer { translationX = shakeX },
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.Bottom,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                BasicTextField(
                    value = wordInput,
                    onValueChange = { if (it.length <= 30) wordInput = it },
                    enabled = isMyTurn,
                    singleLine = true,
                    cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                    textStyle = MaterialTheme.typography.headlineMedium.copy(
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = if (isMyTurn) 1f else 0.45f),
                        textAlign = TextAlign.Center,
                        letterSpacing = 2.5.sp,
                    ),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                    keyboardActions = KeyboardActions(onSend = { submitAction() }),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 8.dp),
                    decorationBox = { innerTextField ->
                        Box(contentAlignment = Alignment.Center) {
                            if (wordInput.isEmpty()) {
                                Text(
                                    text = if (state.expectedStart.isNotEmpty()) {
                                        "STARTS WITH ${state.expectedStart.uppercase()}..."
                                    } else {
                                        "TYPE..."
                                    },
                                    style = MaterialTheme.typography.titleLarge.copy(
                                        color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.45f),
                                        letterSpacing = 2.sp,
                                    ),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            innerTextField()
                        }
                    },
                )
                HorizontalDivider(thickness = 2.dp, color = MaterialTheme.colorScheme.outlineVariant)
            }

            val goInteraction = remember { MutableInteractionSource() }
            val goShape = RoundedCornerShape(4.dp)
            Box(
                modifier = Modifier
                    .alpha(if (isMyTurn) 1f else 0.45f)
                    .pressScale(goInteraction),
            ) {
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .offset(y = 3.dp)
                        .background(Color.Black.copy(alpha = 0.45f), goShape),
                )
                Row(
                    modifier = Modifier
                        .background(
                            if (isMyTurn) WordDuelGo else MaterialTheme.colorScheme.surfaceContainerHighest,
                            goShape,
                        )
                        .clickable(
                            enabled = isMyTurn,
                            interactionSource = goInteraction,
                            indication = null,
                            onClick = submitAction,
                        )
                        .padding(horizontal = 20.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        text = "GO",
                        style = MaterialTheme.typography.titleLarge.copy(letterSpacing = 2.sp),
                        color = if (isMyTurn) WordDuelOnGo else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.Send,
                        contentDescription = "Submit word",
                        tint = if (isMyTurn) WordDuelOnGo else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
        }

        if (state.wordError.isNotEmpty()) {
            Text(
                text = state.wordError.uppercase(),
                style = MaterialTheme.typography.bodyLarge,
                color = WordDuelDanger,
                textAlign = TextAlign.Center,
            )
        }

        WordLogCard(title = "Words Played", entries = state.wordLog)

        // Match Actions
        FlowRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 4.dp, bottom = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(24.dp, Alignment.CenterHorizontally),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (!state.isSolo) {
                Text(
                    text = "REQUEST END",
                    style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 1.8.sp),
                    color = WordDuelWarn,
                    modifier = Modifier
                        .clickable(onClick = onRequestEndGame)
                        .padding(vertical = 4.dp),
                )
            }
            Row(
                modifier = Modifier
                    .clickable { showGiveUpConfirm = true }
                    .padding(vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Flag,
                    contentDescription = null,
                    tint = WordDuelDanger,
                    modifier = Modifier.size(15.dp),
                )
                Text(
                    text = if (state.isSolo) "END RUN" else "GIVE UP",
                    style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 1.8.sp),
                    color = WordDuelDanger,
                )
            }
        }
    }

    if (showGiveUpConfirm) {
        AlertDialog(
            onDismissRequest = { showGiveUpConfirm = false },
            containerColor = MaterialTheme.colorScheme.surfaceContainer,
            shape = RoundedCornerShape(6.dp),
            title = {
                Text(
                    text = if (state.isSolo) "END SOLO RUN?" else "GIVE UP MATCH?",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.primary,
                )
            },
            text = {
                Text(
                    text = if (state.isSolo) {
                        "Your current chain ends and your score is saved."
                    } else {
                        "Forfeits this match to your opponent."
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            },
            confirmButton = {
                Surface(
                    onClick = {
                        showGiveUpConfirm = false
                        onGiveUp()
                    },
                    shape = RoundedCornerShape(4.dp),
                    color = WordDuelDanger,
                    contentColor = Color.White,
                ) {
                    Text(
                        text = if (state.isSolo) "END RUN" else "GIVE UP",
                        style = MaterialTheme.typography.labelLarge,
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 9.dp),
                    )
                }
            },
            dismissButton = {
                TextButton(onClick = { showGiveUpConfirm = false }) {
                    Text(
                        text = "CANCEL",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            },
        )
    }

    state.endGameRequestFrom?.let { requester ->
        AlertDialog(
            onDismissRequest = onDeclineEndGame,
            containerColor = MaterialTheme.colorScheme.surfaceContainer,
            shape = RoundedCornerShape(6.dp),
            title = {
                Text(
                    text = "END MATCH EARLY?",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.primary,
                )
            },
            text = {
                Text(
                    text = "$requester wants to end now and decide by score.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            },
            confirmButton = {
                Surface(
                    onClick = onAcceptEndGame,
                    shape = RoundedCornerShape(4.dp),
                    color = MaterialTheme.colorScheme.primary,
                    contentColor = MaterialTheme.colorScheme.onPrimary,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                ) {
                    Text(
                        text = "ACCEPT",
                        style = MaterialTheme.typography.labelLarge,
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 9.dp),
                    )
                }
            },
            dismissButton = {
                TextButton(onClick = onDeclineEndGame) {
                    Text(
                        text = "DECLINE",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            },
        )
    }
}

/** Segmented arcade energy bar matching .wd-arc-bar on web. */
@Composable
private fun ArcadeSegmentedBar(
    progress: Float,
    fillColor: Color,
    trackColor: Color,
    borderColor: Color?,
    modifier: Modifier = Modifier,
) {
    val clamped = progress.coerceIn(0f, 1f)
    val dividerColor = Color.Black.copy(alpha = 0.35f)
    Box(
        modifier = modifier
            .background(trackColor)
            .then(if (borderColor != null) Modifier.border(2.dp, borderColor) else Modifier),
    ) {
        Canvas(modifier = Modifier.matchParentSize()) {
            if (clamped > 0f) {
                drawRect(
                    color = fillColor,
                    size = Size(size.width * clamped, size.height),
                )
            }
            val step = 12.dp.toPx()
            val gap = 2.dp.toPx()
            var x = step
            while (x < size.width) {
                drawRect(
                    color = dividerColor,
                    topLeft = Offset(x, 0f),
                    size = Size(gap, size.height),
                )
                x += step
            }
        }
    }
}
