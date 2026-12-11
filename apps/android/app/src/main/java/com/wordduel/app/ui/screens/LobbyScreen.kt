package com.wordduel.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.wordduel.app.data.GameMode
import com.wordduel.app.ui.components.RulesDropdown

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun LobbyScreen(
    connected: Boolean,
    savedName: String,
    pbScore: Int,
    pbChain: Int,
    deepLinkRoomCode: String,
    onStartSolo: (name: String, turnSeconds: Int, mode: GameMode) -> Unit,
    onCreateRoom: (name: String, turnSeconds: Int, gameDuration: Int, mode: GameMode) -> Unit,
    onJoinRoom: (name: String, code: String) -> Unit,
) {
    var selectedTab by remember { mutableIntStateOf(0) } // 0 = Multiplayer, 1 = Solo
    var name by remember(savedName) { mutableStateOf(savedName) }
    var joinCode by remember { mutableStateOf(deepLinkRoomCode) }
    var joinError by remember { mutableStateOf("") }
    var createError by remember { mutableStateOf("") }

    var createTurnSeconds by remember { mutableIntStateOf(15) }
    var durationPreset by remember { mutableStateOf("300") }
    var customDurationText by remember { mutableStateOf("90") }
    var createMode by remember { mutableStateOf(GameMode.ELIMINATION) }

    var soloTurnSeconds by remember { mutableIntStateOf(15) }
    var soloMode by remember { mutableStateOf(GameMode.ELIMINATION) }

    LaunchedEffect(deepLinkRoomCode) {
        if (deepLinkRoomCode.isNotEmpty()) {
            selectedTab = 0
            joinCode = deepLinkRoomCode
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
            SegmentedButton(
                selected = selectedTab == 0,
                onClick = { selectedTab = 0 },
                shape = SegmentedButtonDefaults.itemShape(index = 0, count = 2),
                icon = {
                    Icon(
                        imageVector = Icons.Rounded.Group,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                },
            ) {
                Text("Multiplayer", fontWeight = FontWeight.SemiBold)
            }
            SegmentedButton(
                selected = selectedTab == 1,
                onClick = { selectedTab = 1 },
                shape = SegmentedButtonDefaults.itemShape(index = 1, count = 2),
                icon = {
                    Icon(
                        imageVector = Icons.Rounded.Person,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                },
            ) {
                Text("Solo Endless", fontWeight = FontWeight.SemiBold)
            }
        }

        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "DISPLAY NAME",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = name,
                    onValueChange = {
                        if (it.length <= 16) {
                            name = it
                            createError = ""
                            joinError = ""
                        }
                    },
                    placeholder = { Text("Enter your name...") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth(),
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),
                )
            }
        }

        if (selectedTab == 0) {
            // Join Room Card
            Card(
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceContainer,
                ),
                border = if (deepLinkRoomCode.isNotEmpty()) {
                    BorderStroke(2.dp, MaterialTheme.colorScheme.primary)
                } else {
                    null
                },
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "Join a Match",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                        )
                        if (deepLinkRoomCode.isNotEmpty()) {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = MaterialTheme.colorScheme.primaryContainer,
                                contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                            ) {
                                Text(
                                    text = "Invite Link",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        OutlinedTextField(
                            value = joinCode,
                            onValueChange = { input ->
                                val filtered = input.uppercase().filter { it.isLetterOrDigit() }.take(5)
                                joinCode = filtered
                                joinError = ""
                            },
                            placeholder = { Text("CODE") },
                            singleLine = true,
                            shape = RoundedCornerShape(16.dp),
                            textStyle = MaterialTheme.typography.titleMedium.copy(
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                            ),
                            keyboardOptions = KeyboardOptions(
                                capitalization = KeyboardCapitalization.Characters,
                            ),
                            modifier = Modifier.width(124.dp),
                        )

                        Button(
                            onClick = {
                                val trimmedName = name.trim()
                                val cleanCode = joinCode.trim().uppercase()
                                when {
                                    trimmedName.isEmpty() -> joinError = "Enter your display name first."
                                    cleanCode.length != 5 -> joinError = "Enter the 5-character room code."
                                    else -> {
                                        joinError = ""
                                        onJoinRoom(trimmedName, cleanCode)
                                    }
                                }
                            },
                            enabled = connected,
                            shape = RoundedCornerShape(50),
                            modifier = Modifier
                                .weight(1f)
                                .height(54.dp),
                        ) {
                            Text("Join Room", fontWeight = FontWeight.Bold)
                        }
                    }

                    if (joinError.isNotEmpty()) {
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = joinError,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.error,
                        )
                    }
                }
            }

            // Create Room Card
            Card(
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Text(
                        text = "Create Room",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = "Turn Timer",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(0, 5, 10, 15, 20, 30).forEach { sec ->
                                FilterChip(
                                    selected = createTurnSeconds == sec,
                                    onClick = { createTurnSeconds = sec },
                                    label = { Text(if (sec == 0) "Off" else "${sec}s") },
                                )
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = "Match Length",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(
                                "0" to "Unlimited",
                                "120" to "2m",
                                "300" to "5m",
                                "600" to "10m",
                                "custom" to "Custom",
                            ).forEach { (value, label) ->
                                FilterChip(
                                    selected = durationPreset == value,
                                    onClick = { durationPreset = value },
                                    label = { Text(label) },
                                )
                            }
                        }
                        if (durationPreset == "custom") {
                            OutlinedTextField(
                                value = customDurationText,
                                onValueChange = { customDurationText = it.filter(Char::isDigit).take(4) },
                                label = { Text("Duration (30–3600 seconds)") },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                shape = RoundedCornerShape(16.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }

                    ModeSelector(
                        selectedMode = createMode,
                        soloContext = false,
                        onSelect = { createMode = it },
                    )

                    if (createError.isNotEmpty()) {
                        Text(
                            text = createError,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.error,
                        )
                    }

                    Button(
                        onClick = {
                            val trimmedName = name.trim()
                            if (trimmedName.isEmpty()) {
                                createError = "Enter your display name first."
                                return@Button
                            }
                            val duration = if (durationPreset == "custom") {
                                customDurationText.toIntOrNull() ?: 0
                            } else {
                                durationPreset.toIntOrNull() ?: 0
                            }
                            if (durationPreset == "custom" && (duration < 30 || duration > 3600)) {
                                createError = "Custom duration must be 30–3600 seconds."
                                return@Button
                            }
                            createError = ""
                            onCreateRoom(trimmedName, createTurnSeconds, duration, createMode)
                        },
                        enabled = connected,
                        shape = RoundedCornerShape(50),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                    ) {
                        Text("Create Room", fontWeight = FontWeight.Bold)
                    }
                }
            }
        } else {
            // Solo Personal Best Card
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.EmojiEvents,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = "BEST SCORE",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Text(
                            text = pbScore.toString(),
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "LONGEST CHAIN",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            text = pbChain.toString(),
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.tertiary,
                        )
                    }
                }
            }

            // Solo Config Card
            Card(
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Text(
                        text = "Solo Endless Run",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = "Turn Timer",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(0, 5, 10, 15, 20, 30).forEach { sec ->
                                FilterChip(
                                    selected = soloTurnSeconds == sec,
                                    onClick = { soloTurnSeconds = sec },
                                    label = { Text(if (sec == 0) "Relaxed" else "${sec}s") },
                                )
                            }
                        }
                    }

                    ModeSelector(
                        selectedMode = soloMode,
                        soloContext = true,
                        onSelect = { soloMode = it },
                    )

                    Button(
                        onClick = {
                            val trimmed = name.trim().ifEmpty { "Player" }
                            onStartSolo(trimmed, soloTurnSeconds, soloMode)
                        },
                        enabled = connected,
                        shape = RoundedCornerShape(50),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                    ) {
                        Text("Start Solo Run", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        RulesDropdown()
    }
}

@Composable
private fun ModeSelector(
    selectedMode: GameMode,
    soloContext: Boolean,
    onSelect: (GameMode) -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = "Mistake Rule",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            GameMode.entries.forEach { opt ->
                val isSelected = selectedMode == opt
                Surface(
                    onClick = { onSelect(opt) },
                    shape = RoundedCornerShape(18.dp),
                    color = if (isSelected) {
                        MaterialTheme.colorScheme.primaryContainer
                    } else {
                        MaterialTheme.colorScheme.surfaceContainerHighest
                    },
                    contentColor = if (isSelected) {
                        MaterialTheme.colorScheme.onPrimaryContainer
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    },
                    border = BorderStroke(
                        1.dp,
                        if (isSelected) {
                            MaterialTheme.colorScheme.primary
                        } else {
                            MaterialTheme.colorScheme.outlineVariant
                        },
                    ),
                    modifier = Modifier.weight(1f),
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(
                            text = opt.label,
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = if (opt == GameMode.ELIMINATION) {
                                if (soloContext) "1 mistake ends run" else "1 mistake ends match"
                            } else {
                                "-3 pts per mistake"
                            },
                            style = MaterialTheme.typography.bodySmall,
                        )
                    }
                }
            }
        }
    }
}
