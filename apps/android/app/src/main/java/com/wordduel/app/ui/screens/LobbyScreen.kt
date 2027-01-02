package com.wordduel.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.PagerState
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.data.GameMode
import com.wordduel.app.ui.components.AnimatedCounterText
import com.wordduel.app.ui.components.RulesDropdown
import com.wordduel.app.ui.components.pressScale
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

@OptIn(ExperimentalLayoutApi::class)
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
    val pagerState = rememberPagerState(initialPage = 0, pageCount = { 2 })
    val scope = rememberCoroutineScope()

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
            joinCode = deepLinkRoomCode
            pagerState.animateScrollToPage(0)
        }
    }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        unfocusedContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        disabledContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest.copy(alpha = 0.5f),
        focusedBorderColor = MaterialTheme.colorScheme.primary,
        unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant,
    )

    Column(modifier = Modifier.fillMaxSize()) {
        // Top sticky controls: Web-parity sliding pill tab bar + compact Display Name
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            SlidingModeTabs(
                pagerState = pagerState,
                onSelectPage = { page ->
                    scope.launch { pagerState.animateScrollToPage(page) }
                },
            )

            OutlinedTextField(
                value = name,
                onValueChange = {
                    if (it.length <= 16) {
                        name = it
                        createError = ""
                        joinError = ""
                    }
                },
                label = { Text("Display Name") },
                placeholder = { Text("Enter your name...") },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Rounded.Person,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                    )
                },
                singleLine = true,
                shape = RoundedCornerShape(18.dp),
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),
            )
        }

        // Swipeable HorizontalPager between Multiplayer (0) and Solo Endless (1)
        HorizontalPager(
            state = pagerState,
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f),
            contentPadding = PaddingValues(horizontal = 16.dp),
            pageSpacing = 12.dp,
            beyondViewportPageCount = 1,
        ) { page ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(top = 4.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (page == 0) {
                    // Join Room Card
                    Card(
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainer,
                        ),
                        border = BorderStroke(
                            width = if (deepLinkRoomCode.isNotEmpty()) 2.dp else 1.dp,
                            color = if (deepLinkRoomCode.isNotEmpty()) {
                                MaterialTheme.colorScheme.primary
                            } else {
                                MaterialTheme.colorScheme.outlineVariant
                            },
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow)),
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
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
                                            modifier = Modifier.padding(
                                                horizontal = 10.dp,
                                                vertical = 4.dp,
                                            ),
                                        )
                                    }
                                }
                            }
                            Text(
                                text = "Enter a 5-character room code from your friend.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(top = 2.dp),
                            )

                            Spacer(Modifier.height(12.dp))

                            val joinInteraction = remember { MutableInteractionSource() }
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
                                    colors = fieldColors,
                                    textStyle = MaterialTheme.typography.titleMedium.copy(
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.Bold,
                                        letterSpacing = 3.sp,
                                    ),
                                    keyboardOptions = KeyboardOptions(
                                        capitalization = KeyboardCapitalization.Characters,
                                    ),
                                    modifier = Modifier.weight(0.46f),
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
                                    interactionSource = joinInteraction,
                                    shape = RoundedCornerShape(50),
                                    modifier = Modifier
                                        .weight(0.54f)
                                        .height(54.dp)
                                        .pressScale(joinInteraction),
                                ) {
                                    Text("Join Room", fontWeight = FontWeight.Bold, maxLines = 1)
                                }
                            }

                            AnimatedVisibility(
                                visible = joinError.isNotEmpty(),
                                enter = expandVertically() + fadeIn(),
                                exit = shrinkVertically() + fadeOut(),
                            ) {
                                Text(
                                    text = joinError,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.error,
                                    modifier = Modifier.padding(top = 6.dp),
                                )
                            }
                        }
                    }

                    // Create Room Card
                    Card(
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainer,
                        ),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier
                            .fillMaxWidth()
                            .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow)),
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Bolt,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(18.dp),
                                )
                                Text(
                                    text = "Create Room",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                )
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(
                                    text = "Turn Timer",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                FlowRow(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalArrangement = Arrangement.spacedBy(0.dp),
                                ) {
                                    listOf(0, 5, 10, 15, 20, 30).forEach { sec ->
                                        StyledOptionChip(
                                            selected = createTurnSeconds == sec,
                                            label = if (sec == 0) "Off" else "${sec}s",
                                            onClick = { createTurnSeconds = sec },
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
                                FlowRow(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalArrangement = Arrangement.spacedBy(0.dp),
                                ) {
                                    listOf(
                                        "0" to "Unlimited",
                                        "120" to "2m",
                                        "300" to "5m",
                                        "600" to "10m",
                                        "custom" to "Custom",
                                    ).forEach { (value, label) ->
                                        StyledOptionChip(
                                            selected = durationPreset == value,
                                            label = label,
                                            onClick = { durationPreset = value },
                                        )
                                    }
                                }
                                AnimatedVisibility(
                                    visible = durationPreset == "custom",
                                    enter = expandVertically(spring(stiffness = Spring.StiffnessMediumLow)) + fadeIn(),
                                    exit = shrinkVertically() + fadeOut(),
                                ) {
                                    OutlinedTextField(
                                        value = customDurationText,
                                        onValueChange = {
                                            customDurationText = it.filter(Char::isDigit).take(4)
                                        },
                                        label = { Text("Duration (30–3600 seconds)") },
                                        singleLine = true,
                                        colors = fieldColors,
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                        shape = RoundedCornerShape(16.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(top = 6.dp),
                                    )
                                }
                            }

                            ModeSelector(
                                selectedMode = createMode,
                                soloContext = false,
                                onSelect = { createMode = it },
                            )

                            AnimatedVisibility(
                                visible = createError.isNotEmpty(),
                                enter = expandVertically() + fadeIn(),
                                exit = shrinkVertically() + fadeOut(),
                            ) {
                                Text(
                                    text = createError,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.error,
                                )
                            }

                            val createInteraction = remember { MutableInteractionSource() }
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
                                interactionSource = createInteraction,
                                shape = RoundedCornerShape(50),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(50.dp)
                                    .pressScale(createInteraction),
                            ) {
                                Text("Create Room", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                } else {
                    // Solo Personal Best Card
                    Card(
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainer,
                        ),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(IntrinsicSize.Max)
                                .padding(14.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = MaterialTheme.colorScheme.primaryContainer,
                                contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight(),
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(14.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Center,
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.EmojiEvents,
                                            contentDescription = null,
                                            modifier = Modifier.size(14.dp),
                                        )
                                        Text(
                                            text = "BEST SCORE",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                        )
                                    }
                                    Spacer(Modifier.height(2.dp))
                                    AnimatedCounterText(
                                        count = pbScore,
                                        style = MaterialTheme.typography.headlineMedium,
                                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                                    )
                                }
                            }

                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = MaterialTheme.colorScheme.tertiaryContainer,
                                contentColor = MaterialTheme.colorScheme.onTertiaryContainer,
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight(),
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(14.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Center,
                                ) {
                                    Text(
                                        text = "LONGEST CHAIN",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                    )
                                    Spacer(Modifier.height(2.dp))
                                    AnimatedCounterText(
                                        count = pbChain,
                                        style = MaterialTheme.typography.headlineMedium,
                                        color = MaterialTheme.colorScheme.onTertiaryContainer,
                                    )
                                }
                            }
                        }
                    }

                    // Solo Config Card
                    Card(
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainer,
                        ),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Person,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(18.dp),
                                )
                                Text(
                                    text = "Solo Endless Run",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                )
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(
                                    text = "Turn Timer",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                FlowRow(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalArrangement = Arrangement.spacedBy(0.dp),
                                ) {
                                    listOf(0, 5, 10, 15, 20, 30).forEach { sec ->
                                        StyledOptionChip(
                                            selected = soloTurnSeconds == sec,
                                            label = if (sec == 0) "Relaxed" else "${sec}s",
                                            onClick = { soloTurnSeconds = sec },
                                        )
                                    }
                                }
                            }

                            ModeSelector(
                                selectedMode = soloMode,
                                soloContext = true,
                                onSelect = { soloMode = it },
                            )

                            val soloInteraction = remember { MutableInteractionSource() }
                            Button(
                                onClick = {
                                    val trimmed = name.trim().ifEmpty { "Player" }
                                    onStartSolo(trimmed, soloTurnSeconds, soloMode)
                                },
                                enabled = connected,
                                interactionSource = soloInteraction,
                                shape = RoundedCornerShape(50),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(50.dp)
                                    .pressScale(soloInteraction),
                            ) {
                                Text("Start Solo Run", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }

                RulesDropdown()
            }
        }
    }
}

/**
 * Web-parity rounded pill tab switcher whose indicator slides continuously
 * with HorizontalPager drag gestures.
 */
@Composable
private fun SlidingModeTabs(
    pagerState: PagerState,
    onSelectPage: (Int) -> Unit,
) {
    val position = (pagerState.currentPage + pagerState.currentPageOffsetFraction).coerceIn(0f, 1f)

    Surface(
        shape = RoundedCornerShape(50),
        color = MaterialTheme.colorScheme.surfaceContainerHigh,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier
            .fillMaxWidth()
            .height(48.dp),
    ) {
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .padding(4.dp),
        ) {
            val tabWidthPx = (constraints.maxWidth / 2f)
            val tabWidthDp = maxWidth / 2

            // Sliding active pill
            Box(
                modifier = Modifier
                    .offset { IntOffset((tabWidthPx * position).roundToInt(), 0) }
                    .width(tabWidthDp)
                    .fillMaxHeight()
                    .clip(RoundedCornerShape(50))
                    .background(MaterialTheme.colorScheme.secondaryContainer),
            )

            Row(modifier = Modifier.fillMaxSize()) {
                val multiColor by animateColorAsState(
                    targetValue = if (position < 0.5f) {
                        MaterialTheme.colorScheme.onSecondaryContainer
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    },
                    label = "multiTabColor",
                )
                val soloColor by animateColorAsState(
                    targetValue = if (position >= 0.5f) {
                        MaterialTheme.colorScheme.onSecondaryContainer
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    },
                    label = "soloTabColor",
                )

                Row(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(50))
                        .clickable { onSelectPage(0) },
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Group,
                        contentDescription = null,
                        tint = multiColor,
                        modifier = Modifier.size(17.dp),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "Multiplayer",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = multiColor,
                        maxLines = 1,
                    )
                }

                Row(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(50))
                        .clickable { onSelectPage(1) },
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Person,
                        contentDescription = null,
                        tint = soloColor,
                        modifier = Modifier.size(17.dp),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "Solo Endless",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = soloColor,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

@Composable
private fun StyledOptionChip(
    selected: Boolean,
    label: String,
    onClick: () -> Unit,
) {
    FilterChip(
        selected = selected,
        onClick = onClick,
        shape = RoundedCornerShape(14.dp),
        colors = FilterChipDefaults.filterChipColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
            selectedContainerColor = MaterialTheme.colorScheme.primaryContainer,
            labelColor = MaterialTheme.colorScheme.onSurfaceVariant,
            selectedLabelColor = MaterialTheme.colorScheme.onPrimaryContainer,
        ),
        border = FilterChipDefaults.filterChipBorder(
            enabled = true,
            selected = selected,
            borderColor = MaterialTheme.colorScheme.outlineVariant,
            selectedBorderColor = MaterialTheme.colorScheme.primary,
        ),
        label = {
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
            )
        },
    )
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
                val interaction = remember { MutableInteractionSource() }
                val bg by animateColorAsState(
                    targetValue = if (isSelected) {
                        MaterialTheme.colorScheme.primaryContainer
                    } else {
                        MaterialTheme.colorScheme.surfaceContainerHighest
                    },
                    label = "modeBg",
                )
                val fg by animateColorAsState(
                    targetValue = if (isSelected) {
                        MaterialTheme.colorScheme.onPrimaryContainer
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    },
                    label = "modeFg",
                )
                val borderCol by animateColorAsState(
                    targetValue = if (isSelected) {
                        MaterialTheme.colorScheme.primary
                    } else {
                        MaterialTheme.colorScheme.outlineVariant
                    },
                    label = "modeBorder",
                )

                Surface(
                    onClick = { onSelect(opt) },
                    interactionSource = interaction,
                    shape = RoundedCornerShape(18.dp),
                    color = bg,
                    contentColor = fg,
                    border = BorderStroke(1.dp, borderCol),
                    modifier = Modifier
                        .weight(1f)
                        .pressScale(interaction),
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
