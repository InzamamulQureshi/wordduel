package com.wordduel.app.ui.screens

import android.content.Intent
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.data.GameMode
import com.wordduel.app.ui.components.AnimatedWaitingDots
import com.wordduel.app.ui.components.arcadeBlink
import com.wordduel.app.ui.theme.WordDuelWarn
import kotlinx.coroutines.delay

@Composable
fun WaitingScreen(
    roomCode: String,
    mode: GameMode,
    turnSeconds: Int,
    gameDuration: Int,
    onCancel: () -> Unit,
) {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    var copied by remember { mutableStateOf(false) }

    LaunchedEffect(copied) {
        if (copied) {
            delay(2000)
            copied = false
        }
    }

    val durationText = if (gameDuration > 0) "${gameDuration / 60}M MATCH" else "UNLIMITED"
    val turnText = if (turnSeconds > 0) "${turnSeconds}S TURN" else "NO TIMER"
    val modeText = if (mode == GameMode.ELIMINATION) "ELIMINATION" else "PENALTY (-3)"

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        Row(
            modifier = Modifier.arcadeBlink(),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = "WAITING FOR OPPONENT",
                style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 2.8.sp),
                color = WordDuelWarn,
            )
            AnimatedWaitingDots(
                style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 2.sp),
                color = WordDuelWarn,
            )
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "ROOM CODE",
                style = MaterialTheme.typography.labelMedium.copy(letterSpacing = 2.5.sp),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = roomCode,
                style = MaterialTheme.typography.displayLarge.copy(
                    fontSize = 62.sp,
                    lineHeight = 62.sp,
                    letterSpacing = 10.sp,
                    shadow = Shadow(
                        color = MaterialTheme.colorScheme.tertiary,
                        offset = Offset(0f, 5f),
                        blurRadius = 0f,
                    ),
                ),
                color = MaterialTheme.colorScheme.primary,
                textAlign = TextAlign.Center,
            )
        }

        Text(
            text = "$modeText • $turnText • $durationText",
            style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 1.sp),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            ArcadeActionButton(
                label = if (copied) "COPIED" else "COPY CODE",
                enabled = true,
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
                onClick = {
                    clipboard.setText(AnnotatedString(roomCode))
                    copied = true
                },
                modifier = Modifier.weight(1f),
            )
            ArcadeActionButton(
                label = "SHARE LINK",
                enabled = true,
                containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                contentColor = MaterialTheme.colorScheme.onSurface,
                borderColor = MaterialTheme.colorScheme.outlineVariant,
                onClick = {
                    val inviteUrl = "https://wordduels-beta.vercel.app/?room=$roomCode"
                    val sendIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(
                            Intent.EXTRA_TEXT,
                            "Join my WordDuel match with code $roomCode: $inviteUrl",
                        )
                    }
                    context.startActivity(Intent.createChooser(sendIntent, "Share Room Invite"))
                },
                modifier = Modifier.weight(1f),
            )
        }

        Row(
            modifier = Modifier
                .clickable(onClick = onCancel)
                .padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(16.dp),
            )
            Spacer(Modifier.width(6.dp))
            Text(
                text = "CANCEL",
                style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 2.sp),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
