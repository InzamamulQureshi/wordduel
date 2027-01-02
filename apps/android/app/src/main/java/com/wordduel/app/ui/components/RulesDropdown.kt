package com.wordduel.app.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelWarn

/** Dedicated unboxed Coin-Op Attract HOW TO PLAY screen (solid dividers, zero dashed lines). */
@Composable
fun RulesView(onBack: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Text(
            text = "HOW TO PLAY",
            style = MaterialTheme.typography.headlineLarge.copy(
                shadow = Shadow(
                    color = MaterialTheme.colorScheme.tertiary,
                    offset = Offset(0f, 6f),
                    blurRadius = 0f,
                ),
            ),
            color = MaterialTheme.colorScheme.primary,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth(),
        )

        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "1. WORD CHAIN",
                style = MaterialTheme.typography.titleMedium,
                color = WordDuelWarn,
            )
            Text(
                text = "Open with any real English word (2+ letters, A-Z only). Every next word must start with the previous word's last letter.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                text = "tiger -> rabbit -> thorn -> night",
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(
                text = "No repeated words within the same match.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        HorizontalDivider(thickness = 2.dp, color = MaterialTheme.colorScheme.outlineVariant)

        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "2. MODES & MISTAKES",
                style = MaterialTheme.typography.titleMedium,
                color = WordDuelWarn,
            )
            Text(
                text = "Wrong start letter, repeat word, unknown word, or timeout counts as a mistake.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                text = "ELIMINATION: 1 mistake ends the match.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.tertiary,
            )
            Text(
                text = "PENALTY: -3 pts (min 0) and passes the turn.",
                style = MaterialTheme.typography.bodyMedium,
                color = WordDuelGo,
            )
            Text(
                text = "Match clock: highest score when time ends wins (ties draw).",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        HorizontalDivider(thickness = 2.dp, color = MaterialTheme.colorScheme.outlineVariant)

        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = "3. SCORING",
                style = MaterialTheme.typography.titleMedium,
                color = WordDuelWarn,
            )
            listOf(
                "2-4 LETTERS" to "1 PT",
                "5 LETTERS" to "3 PTS (+1)",
                "6 LETTERS" to "4 PTS (+1)",
                "7+ LETTERS" to "(LEN-3) + 3",
            ).forEach { (len, pts) ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 2.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(text = len, style = MaterialTheme.typography.bodyMedium)
                    Text(text = pts, style = MaterialTheme.typography.bodyMedium, color = WordDuelGo)
                }
                HorizontalDivider(thickness = 1.dp, color = MaterialTheme.colorScheme.outlineVariant)
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "4. MATCH CONTROLS",
                style = MaterialTheme.typography.titleMedium,
                color = WordDuelWarn,
            )
            Text(
                text = "Mutual end game settles by current score • Rematch stays inside the same room • Seat held for 25s if your connection drops briefly.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        Spacer(Modifier.height(4.dp))

        Button(
            onClick = onBack,
            shape = RoundedCornerShape(4.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
        ) {
            Text(text = "BACK TO MENU", style = MaterialTheme.typography.titleSmall)
        }
    }
}
