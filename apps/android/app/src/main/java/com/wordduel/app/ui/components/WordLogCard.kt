package com.wordduel.app.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.clickable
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import com.wordduel.app.data.WordEntry
import com.wordduel.app.ui.theme.WordDuelWarn

/** Unboxed inline Coin-Op word log with tap-to-inspect definitions. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WordLogCard(
    title: String,
    entries: List<WordEntry>,
    modifier: Modifier = Modifier,
) {
    var selectedEntry by remember { mutableStateOf<WordEntry?>(null) }

    Column(
        modifier = modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        HorizontalDivider(thickness = 2.dp, color = MaterialTheme.colorScheme.outlineVariant)
        Spacer(Modifier.height(12.dp))

        Text(
            text = "${title.uppercase()} (${entries.size})",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        Spacer(Modifier.height(8.dp))

        if (entries.isEmpty()) {
            Text(
                text = "NO WORDS YET",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.65f),
            )
        } else {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                entries.forEach { entry ->
                    val isP1 = entry.playerIndex == 0
                    val selected = selectedEntry == entry
                    Row(
                        modifier = Modifier.clickable {
                            selectedEntry = if (selected) null else entry
                        },
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = entry.word.uppercase(),
                            style = MaterialTheme.typography.bodyMedium,
                            color = if (isP1) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.tertiary,
                            textDecoration = if (selected) TextDecoration.Underline else TextDecoration.None,
                        )
                        Text(
                            text = "+${entry.pts}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.8f),
                            modifier = Modifier.padding(start = 3.dp),
                        )
                    }
                }
            }

            AnimatedVisibility(
                visible = selectedEntry != null,
                enter = fadeIn(),
                exit = fadeOut(),
            ) {
                selectedEntry?.let { entry ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        HorizontalDivider(thickness = 1.dp, color = MaterialTheme.colorScheme.outlineVariant)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = "${entry.word.uppercase()} (${entry.playedBy} +${entry.pts}) — ${entry.definition.ifBlank { "No definition found." }}",
                            style = MaterialTheme.typography.bodySmall,
                            color = WordDuelWarn,
                            textAlign = TextAlign.Center,
                        )
                    }
                }
            }
        }
    }
}
