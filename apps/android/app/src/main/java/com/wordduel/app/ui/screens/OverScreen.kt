package com.wordduel.app.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.data.GameUiState
import com.wordduel.app.data.RematchStatus
import com.wordduel.app.ui.components.WordLogCard
import com.wordduel.app.ui.components.arcadeBlink
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelWarn

private fun padScore(n: Int): String = n.coerceAtLeast(0).toString().padStart(5, '0')

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun OverScreen(
    state: GameUiState,
    onRematch: () -> Unit,
    onMainMenu: () -> Unit,
) {
    val result = state.gameOverResult ?: return
    val isSolo = result.isSolo
    val soloScore = result.scores.firstOrNull()?.score ?: state.players.firstOrNull()?.points ?: 0

    val pulseTransition = rememberInfiniteTransition(label = "rematchPulse")
    val rematchPulse by pulseTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.04f,
        animationSpec = infiniteRepeatable(
            animation = tween(680, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "rematchScale",
    )

    val heroScale = remember { Animatable(0.84f) }
    LaunchedEffect(result) {
        heroScale.snapTo(0.84f)
        heroScale.animateTo(
            targetValue = 1f,
            animationSpec = spring(
                dampingRatio = Spring.DampingRatioMediumBouncy,
                stiffness = Spring.StiffnessLow,
            ),
        )
    }

    val isRematchRequested = state.rematchStatus == RematchStatus.REQUESTED
    val rematchEnabled = state.rematchStatus != RematchStatus.PENDING &&
        state.rematchStatus != RematchStatus.DECLINED

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        Text(
            text = if (isSolo) "RUN OVER" else "GAME OVER",
            style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 4.sp),
            color = MaterialTheme.colorScheme.tertiary,
            modifier = Modifier.arcadeBlink(),
        )

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = when {
                    isSolo -> "SCORE ${padScore(soloScore)}"
                    result.draw -> "DRAW GAME"
                    else -> "${(result.winner ?: "UNKNOWN").uppercase()} WINS"
                },
                style = MaterialTheme.typography.displaySmall.copy(
                    fontSize = 48.sp,
                    lineHeight = 50.sp,
                    letterSpacing = 3.sp,
                    shadow = Shadow(
                        color = MaterialTheme.colorScheme.tertiary,
                        offset = Offset(0f, 4f),
                        blurRadius = 0f,
                    ),
                ),
                color = WordDuelWarn,
                textAlign = TextAlign.Center,
                modifier = Modifier.graphicsLayer {
                    scaleX = heroScale.value
                    scaleY = heroScale.value
                },
            )

            Spacer(Modifier.height(8.dp))

            Text(
                text = result.reason.uppercase() + if (isSolo) " • ${state.wordLog.size} WORDS" else "",
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.tertiary,
                textAlign = TextAlign.Center,
            )

            if (state.isNewBest) {
                Spacer(Modifier.height(8.dp))
                Text(
                    text = "★ NEW HI-SCORE! ★",
                    style = MaterialTheme.typography.titleMedium.copy(letterSpacing = 2.5.sp),
                    color = WordDuelGo,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.graphicsLayer {
                        scaleX = heroScale.value
                        scaleY = heroScale.value
                    },
                )
            }
        }

        // Clean horizontal score summary
        Column(modifier = Modifier.fillMaxWidth()) {
            HorizontalDivider(thickness = 1.dp, color = MaterialTheme.colorScheme.outlineVariant)
            FlowRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(28.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                if (isSolo) {
                    Text(
                        text = buildAnnotatedString {
                            withStyle(SpanStyle(color = MaterialTheme.colorScheme.onSurfaceVariant)) { append("RUN ") }
                            withStyle(SpanStyle(color = MaterialTheme.colorScheme.primary)) { append(padScore(soloScore)) }
                        },
                        style = MaterialTheme.typography.titleLarge,
                    )
                    Text(
                        text = buildAnnotatedString {
                            withStyle(SpanStyle(color = MaterialTheme.colorScheme.onSurfaceVariant)) { append("BEST ") }
                            withStyle(SpanStyle(color = WordDuelWarn)) { append(padScore(state.pbScore)) }
                        },
                        style = MaterialTheme.typography.titleLarge,
                    )
                } else {
                    result.scores.forEachIndexed { idx, s ->
                        Text(
                            text = buildAnnotatedString {
                                withStyle(
                                    SpanStyle(
                                        color = if (idx == 0) {
                                            MaterialTheme.colorScheme.primary
                                        } else {
                                            MaterialTheme.colorScheme.tertiary
                                        },
                                    ),
                                ) { append("${s.name.uppercase()} ") }
                                withStyle(SpanStyle(color = MaterialTheme.colorScheme.onSurface)) {
                                    append(padScore(s.score))
                                }
                            },
                            style = MaterialTheme.typography.titleLarge,
                        )
                    }
                }
            }
            HorizontalDivider(thickness = 1.dp, color = MaterialTheme.colorScheme.outlineVariant)
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            ArcadeActionButton(
                label = when {
                    isSolo -> "PLAY AGAIN"
                    isRematchRequested -> "ACCEPT!"
                    state.rematchStatus == RematchStatus.PENDING -> "WAITING..."
                    else -> "REMATCH"
                },
                enabled = rematchEnabled,
                containerColor = if (isRematchRequested) WordDuelWarn else MaterialTheme.colorScheme.primary,
                contentColor = if (isRematchRequested) Color(0xFF1A1102) else MaterialTheme.colorScheme.onPrimary,
                onClick = onRematch,
                modifier = Modifier
                    .weight(1f)
                    .graphicsLayer {
                        if (isRematchRequested) {
                            scaleX = rematchPulse
                            scaleY = rematchPulse
                        }
                    },
            )

            ArcadeActionButton(
                label = "TITLE",
                enabled = true,
                containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                contentColor = MaterialTheme.colorScheme.onSurface,
                borderColor = MaterialTheme.colorScheme.outlineVariant,
                onClick = onMainMenu,
                modifier = Modifier.weight(1f),
            )
        }

        if (state.rematchMessage.isNotEmpty()) {
            Text(
                text = state.rematchMessage.uppercase(),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
            )
        }

        WordLogCard(title = "All Words Played", entries = state.wordLog)
    }
}
