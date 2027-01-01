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
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.wordduel.app.data.GameUiState
import com.wordduel.app.data.RematchStatus
import com.wordduel.app.ui.components.AnimatedCounterText
import com.wordduel.app.ui.components.WordLogCard
import com.wordduel.app.ui.components.pressScale
import com.wordduel.app.ui.theme.WordDuelWarn

@Composable
fun OverScreen(
    state: GameUiState,
    onRematch: () -> Unit,
    onMainMenu: () -> Unit,
) {
    val result = state.gameOverResult ?: return
    val isSolo = result.isSolo
    val soloScore = result.scores.firstOrNull()?.score ?: state.players.firstOrNull()?.points ?: 0
    val myPlayer = state.players.firstOrNull { it.id == state.myPlayerId }
    val iWonMulti = !isSolo && !result.draw && result.winner != null && result.winner == myPlayer?.name
    val shouldCelebrate = iWonMulti || (isSolo && state.isNewBest)

    val winnerIndex = result.winner?.let { w -> state.players.indexOfFirst { it.name == w } } ?: -1
    val winnerAccent = when {
        isSolo || result.draw -> WordDuelWarn
        winnerIndex == 1 -> MaterialTheme.colorScheme.tertiary
        else -> MaterialTheme.colorScheme.primary
    }

    val pulseTransition = rememberInfiniteTransition(label = "rematchPulse")
    val rematchPulse by pulseTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.045f,
        animationSpec = infiniteRepeatable(
            animation = tween(680, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "rematchScale",
    )

    // Celebratory entrance pop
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

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Card(
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                border = BorderStroke(
                    width = if (shouldCelebrate) 1.5.dp else 1.dp,
                    color = if (shouldCelebrate) {
                        winnerAccent.copy(alpha = 0.55f)
                    } else {
                        MaterialTheme.colorScheme.outlineVariant
                    },
                ),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = MaterialTheme.colorScheme.secondaryContainer,
                        contentColor = MaterialTheme.colorScheme.onSecondaryContainer,
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.EmojiEvents,
                                contentDescription = null,
                                tint = WordDuelWarn,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = if (isSolo) "[ SOLO RUN OVER ]" else "[ GAME OVER ]",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                    }

                    Spacer(Modifier.height(14.dp))

                    Text(
                        text = when {
                            isSolo -> "FINAL SCORE"
                            result.draw -> "MATCH RESULT"
                            else -> "WINNER"
                        },
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )

                    Text(
                        text = when {
                            isSolo -> "$soloScore pts"
                            result.draw -> "It's a Tie!"
                            else -> result.winner ?: "Unknown"
                        },
                        style = MaterialTheme.typography.headlineLarge.copy(
                            shadow = Shadow(
                                color = winnerAccent.copy(alpha = 0.45f),
                                offset = Offset.Zero,
                                blurRadius = 18f,
                            ),
                        ),
                        fontWeight = FontWeight.ExtraBold,
                        color = winnerAccent,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.graphicsLayer {
                            scaleX = heroScale.value
                            scaleY = heroScale.value
                        },
                    )

                    Spacer(Modifier.height(6.dp))

                    Text(
                        text = result.reason + if (isSolo) " (${state.wordLog.size} words chained)" else "",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.error,
                        textAlign = TextAlign.Center,
                    )

                    if (state.isNewBest) {
                        Spacer(Modifier.height(12.dp))
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = WordDuelWarn.copy(alpha = 0.18f),
                            contentColor = WordDuelWarn,
                            border = BorderStroke(1.dp, WordDuelWarn.copy(alpha = 0.55f)),
                            modifier = Modifier.graphicsLayer {
                                scaleX = heroScale.value
                                scaleY = heroScale.value
                            },
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.AutoAwesome,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp),
                                )
                                Text(
                                    text = "New Personal Best!",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(18.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        if (isSolo) {
                            FinalScoreBox(
                                label = "This Run",
                                score = soloScore,
                                highlighted = false,
                                useTertiary = false,
                                modifier = Modifier.weight(1f),
                            )
                            FinalScoreBox(
                                label = "Best Record",
                                score = state.pbScore,
                                highlighted = true,
                                useTertiary = false,
                                modifier = Modifier.weight(1f),
                            )
                        } else {
                            result.scores.forEachIndexed { idx, s ->
                                FinalScoreBox(
                                    label = s.name,
                                    score = s.score,
                                    highlighted = !result.draw && s.name == result.winner,
                                    useTertiary = idx == 1,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(20.dp))

                    val rematchInteraction = remember { MutableInteractionSource() }
                    val menuInteraction = remember { MutableInteractionSource() }
                    val isRematchRequested = state.rematchStatus == RematchStatus.REQUESTED

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Button(
                            onClick = onRematch,
                            enabled = state.rematchStatus != RematchStatus.PENDING &&
                                state.rematchStatus != RematchStatus.DECLINED,
                            interactionSource = rematchInteraction,
                            shape = RoundedCornerShape(50),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                            colors = if (isRematchRequested) {
                                ButtonDefaults.buttonColors(
                                    containerColor = WordDuelWarn,
                                    contentColor = Color(0xFF1C1917),
                                )
                            } else {
                                ButtonDefaults.buttonColors()
                            },
                            modifier = Modifier
                                .weight(1f)
                                .height(50.dp)
                                .graphicsLayer {
                                    if (isRematchRequested) {
                                        scaleX = rematchPulse
                                        scaleY = rematchPulse
                                    }
                                }
                                .pressScale(rematchInteraction),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Refresh,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = when {
                                    isSolo -> "Play Again"
                                    isRematchRequested -> "Accept!"
                                    state.rematchStatus == RematchStatus.PENDING -> "Waiting..."
                                    else -> "Rematch"
                                },
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                softWrap = false,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }

                        FilledTonalButton(
                            onClick = onMainMenu,
                            interactionSource = menuInteraction,
                            shape = RoundedCornerShape(50),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(50.dp)
                                .pressScale(menuInteraction),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Home,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = "Main Menu",
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                softWrap = false,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }

                    if (state.rematchMessage.isNotEmpty()) {
                        Spacer(Modifier.height(10.dp))
                        Text(
                            text = state.rematchMessage,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }

            WordLogCard(title = "All Words Played", entries = state.wordLog)
    }
}

@Composable
private fun FinalScoreBox(
    label: String,
    score: Int,
    highlighted: Boolean,
    useTertiary: Boolean,
    modifier: Modifier = Modifier,
) {
    val containerColor = when {
        highlighted && useTertiary -> MaterialTheme.colorScheme.tertiaryContainer
        highlighted -> MaterialTheme.colorScheme.primaryContainer
        else -> MaterialTheme.colorScheme.surfaceContainerHighest
    }
    val contentColor = when {
        highlighted && useTertiary -> MaterialTheme.colorScheme.onTertiaryContainer
        highlighted -> MaterialTheme.colorScheme.onPrimaryContainer
        else -> MaterialTheme.colorScheme.onSurface
    }
    val borderColor = when {
        highlighted && useTertiary -> MaterialTheme.colorScheme.tertiary
        highlighted -> MaterialTheme.colorScheme.primary
        else -> MaterialTheme.colorScheme.outlineVariant
    }

    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(20.dp),
        color = containerColor,
        contentColor = contentColor,
        border = BorderStroke(
            width = if (highlighted) 2.dp else 1.dp,
            color = borderColor,
        ),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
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
