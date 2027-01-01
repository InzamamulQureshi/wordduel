package com.wordduel.app.ui.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelWarn
import kotlinx.coroutines.delay

/** Smooth vertical rolling counter for scores, rounds, and personal bests. */
@Composable
fun AnimatedCounterText(
    count: Int,
    style: TextStyle = LocalTextStyle.current,
    color: Color = Color.Unspecified,
    modifier: Modifier = Modifier,
) {
    AnimatedContent(
        targetState = count,
        transitionSpec = {
            if (targetState >= initialState) {
                (slideInVertically(tween(220)) { h -> h / 2 } + fadeIn(tween(180)))
                    .togetherWith(slideOutVertically(tween(180)) { h -> -h / 2 } + fadeOut(tween(120)))
            } else {
                (slideInVertically(tween(220)) { h -> -h / 2 } + fadeIn(tween(180)))
                    .togetherWith(slideOutVertically(tween(180)) { h -> h / 2 } + fadeOut(tween(120)))
            }
        },
        modifier = modifier,
        label = "counterRoll",
    ) { value ->
        Text(text = value.toString(), style = style, color = color, maxLines = 1)
    }
}

/** Triggers a crisp horizontal shake animation whenever [triggerKey] changes to a non-empty value. */
@Composable
fun rememberShakeTranslationX(triggerKey: Any?): Float {
    val offset = remember { Animatable(0f) }
    LaunchedEffect(triggerKey) {
        if (triggerKey != null && triggerKey.toString().isNotEmpty()) {
            offset.snapTo(0f)
            offset.animateTo(
                targetValue = 0f,
                animationSpec = keyframes {
                    durationMillis = 340
                    -14f at 50
                    14f at 110
                    -10f at 170
                    10f at 230
                    -4f at 285
                    0f at 340
                },
            )
        }
    }
    return offset.value
}

/** Tactile spring bounce scale when a button or card is pressed. */
@Composable
fun Modifier.pressScale(
    interactionSource: MutableInteractionSource,
    pressedScale: Float = 0.96f,
): Modifier {
    val isPressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (isPressed) pressedScale else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMedium),
        label = "pressScale",
    )
    return this.graphicsLayer {
        scaleX = scale
        scaleY = scale
    }
}

/** Smoothly pulsing indicator dot for waiting/live status badges. */
@Composable
fun PulsingDot(
    color: Color,
    size: Dp = 8.dp,
    modifier: Modifier = Modifier,
) {
    val transition = rememberInfiniteTransition(label = "pulsingDot")
    val alpha by transition.animateFloat(
        initialValue = 1f,
        targetValue = 0.35f,
        animationSpec = infiniteRepeatable(
            animation = tween(750, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "dotAlpha",
    )
    val scale by transition.animateFloat(
        initialValue = 1f,
        targetValue = 0.8f,
        animationSpec = infiniteRepeatable(
            animation = tween(750, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "dotScale",
    )
    Box(
        modifier = modifier
            .size(size)
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
            }
            .alpha(alpha)
            .clip(CircleShape)
            .background(color),
    )
}

/** Animated cycling ellipsis ("", ".", "..", "...") matching .wd-dots on web. */
@Composable
fun AnimatedWaitingDots(
    style: TextStyle = LocalTextStyle.current,
    color: Color = Color.Unspecified,
) {
    var count by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(420)
            count = (count + 1) % 4
        }
    }
    Text(
        text = ".".repeat(count).padEnd(3, '\u00A0'),
        style = style,
        color = color,
        maxLines = 1,
    )
}

private data class ConfettiSpec(
    val startXFraction: Float,
    val widthDp: Float,
    val heightDp: Float,
    val colorIndex: Int,
    val driftPx: Float,
    val rotationDeg: Float,
    val delayFraction: Float,
    val durationFraction: Float,
)

/** Celebratory confetti shower matching apps/web/src/components/ConfettiBurst.tsx. */
@Composable
fun ConfettiBurst(
    active: Boolean,
    modifier: Modifier = Modifier,
) {
    if (!active) return

    val primary = MaterialTheme.colorScheme.primary
    val tertiary = MaterialTheme.colorScheme.tertiary
    val palette = remember(primary, tertiary) {
        listOf(primary, tertiary, WordDuelWarn, WordDuelGo, Color.White)
    }
    val pieces = remember {
        List(34) { i ->
            ConfettiSpec(
                startXFraction = ((i * 2.95f + ((i * 17) % 7)) % 100f) / 100f,
                widthDp = 6f + (i % 5),
                heightDp = 10f + (i % 4) * 3f,
                colorIndex = i % 5,
                driftPx = (if (i % 2 == 0) 1f else -1f) * (24f + ((i * 19) % 70)),
                rotationDeg = (if (i % 2 == 0) 1f else -1f) * (360f + ((i * 47) % 360)),
                delayFraction = ((i % 10) * 0.045f) / 2.8f,
                durationFraction = (2.0f + (i % 6) * 0.14f) / 2.8f,
            )
        }
    }

    val progress = remember { Animatable(0f) }
    LaunchedEffect(active) {
        progress.snapTo(0f)
        progress.animateTo(
            targetValue = 1f,
            animationSpec = tween(durationMillis = 2800, easing = LinearEasing),
        )
    }

    Canvas(modifier = modifier) {
        val globalT = progress.value
        val corner = CornerRadius(2.dp.toPx(), 2.dp.toPx())
        pieces.forEach { p ->
            val localT = ((globalT - p.delayFraction) / p.durationFraction).coerceIn(0f, 1f)
            if (localT <= 0f || localT >= 1f) return@forEach

            val easeY = localT * (1f + 0.12f * localT)
            val x = size.width * p.startXFraction + p.driftPx * localT
            val y = -20.dp.toPx() + (size.height + 60.dp.toPx()) * easeY
            val alpha = if (localT > 0.72f) ((1f - localT) / 0.28f).coerceIn(0f, 1f) else 1f
            val w = p.widthDp.dp.toPx()
            val h = p.heightDp.dp.toPx()

            withTransform({
                rotate(degrees = p.rotationDeg * localT, pivot = Offset(x, y))
            }) {
                drawRoundRect(
                    color = palette[p.colorIndex].copy(alpha = alpha),
                    topLeft = Offset(x - w / 2f, y - h / 2f),
                    size = Size(w, h),
                    cornerRadius = corner,
                )
            }
        }
    }
}
