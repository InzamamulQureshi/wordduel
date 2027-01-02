package com.wordduel.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.data.GameMode
import com.wordduel.app.ui.components.pressScale
import com.wordduel.app.ui.theme.WordDuelDanger
import com.wordduel.app.ui.theme.WordDuelGo
import com.wordduel.app.ui.theme.WordDuelOnGo
import com.wordduel.app.ui.theme.WordDuelWarn
import kotlinx.coroutines.launch

private val TIMER_OPTIONS = listOf(0, 5, 10, 15, 20, 30)
private val DURATION_OPTIONS = listOf(
    "0" to "UNLIMITED",
    "120" to "2M",
    "300" to "5M",
    "600" to "10M",
    "custom" to "CUSTOM",
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun LobbyScreen(
    connected: Boolean,
    savedName: String,
    pbScore: Int,
    pbChain: Int,
    deepLinkRoomCode: String,
    onOpenRules: () -> Unit,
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

    val cycleTurn: (Int) -> Int = { current ->
        val idx = TIMER_OPTIONS.indexOf(current)
        TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.size]
    }
    val cycleDuration: () -> Unit = {
        val idx = DURATION_OPTIONS.indexOfFirst { it.first == durationPreset }
        durationPreset = DURATION_OPTIONS[(idx + 1) % DURATION_OPTIONS.size].first
        createError = ""
    }
    val activeDurationLabel = DURATION_OPTIONS.firstOrNull { it.first == durationPreset }?.second ?: "5M"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.height(8.dp))

        // Classic Coin-Op Title
        Text(
            text = "HI-SCORE ${pbScore.coerceAtLeast(0).toString().padStart(5, '0')} • CHAIN $pbChain",
            style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 2.5.sp),
            color = WordDuelGo,
            textAlign = TextAlign.Center,
        )

        Spacer(Modifier.height(6.dp))

        Text(
            text = "WORDDUEL",
            style = MaterialTheme.typography.displayLarge.copy(
                fontSize = 62.sp,
                lineHeight = 62.sp,
                letterSpacing = 6.sp,
                shadow = Shadow(
                    color = MaterialTheme.colorScheme.tertiary,
                    offset = Offset(0f, 5f),
                    blurRadius = 0f,
                ),
            ),
            color = MaterialTheme.colorScheme.primary,
            textAlign = TextAlign.Center,
        )

        Spacer(Modifier.height(22.dp))

        // ▶ Cursor Mode Selector (synced with HorizontalPager swipe)
        val isMulti = pagerState.currentPage == 0
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(
                text = (if (isMulti) "▶ " else "\u00A0\u00A0") + "MULTIPLAYER",
                style = MaterialTheme.typography.titleLarge.copy(letterSpacing = 2.5.sp),
                color = if (isMulti) WordDuelWarn else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier
                    .clickable { scope.launch { pagerState.animateScrollToPage(0) } }
                    .padding(horizontal = 12.dp, vertical = 4.dp),
            )
            Text(
                text = (if (!isMulti) "▶ " else "\u00A0\u00A0") + "SOLO ENDLESS",
                style = MaterialTheme.typography.titleLarge.copy(letterSpacing = 2.5.sp),
                color = if (!isMulti) WordDuelWarn else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier
                    .clickable { scope.launch { pagerState.animateScrollToPage(1) } }
                    .padding(horizontal = 12.dp, vertical = 4.dp),
            )
        }

        Spacer(Modifier.height(20.dp))

        // Player Name Underline Input
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
        ) {
            Text(
                text = "NAME",
                style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 1.5.sp),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.width(12.dp))
            ArcadeUnderlineField(
                value = name,
                onValueChange = {
                    if (it.length <= 16) {
                        name = it
                        createError = ""
                        joinError = ""
                    }
                },
                placeholder = "ENTER NAME",
                textColor = MaterialTheme.colorScheme.onSurface,
                capitalization = KeyboardCapitalization.Characters,
                modifier = Modifier.width(190.dp),
            )
        }

        Spacer(Modifier.height(22.dp))

        // Swipeable pages (0 = Multiplayer, 1 = Solo Endless)
        HorizontalPager(
            state = pagerState,
            modifier = Modifier.fillMaxWidth(),
            beyondViewportPageCount = 1,
            verticalAlignment = Alignment.Top,
        ) { page ->
            if (page == 0) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(18.dp),
                ) {
                    // Inline clickable Arcade Config Strip
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(18.dp, Alignment.CenterHorizontally),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        ConfigToken(
                            label = "TIMER",
                            value = if (createTurnSeconds == 0) "OFF" else "${createTurnSeconds}S",
                            valueColor = MaterialTheme.colorScheme.onSurface,
                            onClick = { createTurnSeconds = cycleTurn(createTurnSeconds) },
                        )
                        ConfigToken(
                            label = "CLOCK",
                            value = activeDurationLabel,
                            valueColor = MaterialTheme.colorScheme.onSurface,
                            onClick = cycleDuration,
                        )
                        ConfigToken(
                            label = "RULE",
                            value = createMode.label.uppercase(),
                            valueColor = if (createMode == GameMode.ELIMINATION) {
                                MaterialTheme.colorScheme.primary
                            } else {
                                WordDuelGo
                            },
                            onClick = {
                                createMode = if (createMode == GameMode.ELIMINATION) {
                                    GameMode.PENALTY
                                } else {
                                    GameMode.ELIMINATION
                                }
                            },
                        )
                    }

                    AnimatedVisibility(
                        visible = durationPreset == "custom",
                        enter = expandVertically() + fadeIn(),
                        exit = shrinkVertically() + fadeOut(),
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Text(
                                text = "CUSTOM SEC (30–3600)",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            ArcadeUnderlineField(
                                value = customDurationText,
                                onValueChange = { customDurationText = it.filter(Char::isDigit).take(4) },
                                placeholder = "90",
                                textColor = WordDuelWarn,
                                keyboardType = KeyboardType.Number,
                                modifier = Modifier.width(84.dp),
                            )
                        }
                    }

                    // Stacked Coin-Op Actions: Create Room + Code/Join
                    ArcadeActionButton(
                        label = "CREATE ROOM",
                        enabled = connected,
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = MaterialTheme.colorScheme.onPrimary,
                        onClick = {
                            val trimmedName = name.trim()
                            if (trimmedName.isEmpty()) {
                                createError = "ENTER YOUR NAME FIRST."
                                return@ArcadeActionButton
                            }
                            val duration = if (durationPreset == "custom") {
                                customDurationText.toIntOrNull() ?: 0
                            } else {
                                durationPreset.toIntOrNull() ?: 0
                            }
                            if (durationPreset == "custom" && (duration < 30 || duration > 3600)) {
                                createError = "CUSTOM CLOCK MUST BE 30–3600S."
                                return@ArcadeActionButton
                            }
                            createError = ""
                            joinError = ""
                            onCreateRoom(trimmedName, createTurnSeconds, duration, createMode)
                        },
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.Bottom,
                    ) {
                        ArcadeUnderlineField(
                            value = joinCode,
                            onValueChange = { input ->
                                joinCode = input.uppercase().filter { it.isLetterOrDigit() }.take(5)
                                joinError = ""
                            },
                            placeholder = deepLinkRoomCode.ifEmpty { "CODE" },
                            textColor = WordDuelWarn,
                            capitalization = KeyboardCapitalization.Characters,
                            letterSpacingSp = 4f,
                            modifier = Modifier.weight(1f),
                        )

                        ArcadeActionButton(
                            label = "JOIN",
                            enabled = connected,
                            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                            contentColor = MaterialTheme.colorScheme.onSurface,
                            borderColor = MaterialTheme.colorScheme.outlineVariant,
                            onClick = {
                                val trimmedName = name.trim()
                                val cleanCode = joinCode.trim().uppercase()
                                when {
                                    trimmedName.isEmpty() -> joinError = "ENTER YOUR NAME FIRST."
                                    cleanCode.length != 5 -> joinError = "ENTER THE 5-LETTER ROOM CODE."
                                    else -> {
                                        joinError = ""
                                        createError = ""
                                        onJoinRoom(trimmedName, cleanCode)
                                    }
                                }
                            },
                            modifier = Modifier.width(112.dp),
                        )
                    }

                    if (deepLinkRoomCode.isNotEmpty()) {
                        Text(
                            text = "INVITE LINK DETECTED: $deepLinkRoomCode",
                            style = MaterialTheme.typography.labelMedium.copy(letterSpacing = 1.5.sp),
                            color = WordDuelGo,
                            textAlign = TextAlign.Center,
                        )
                    }

                    val err = createError.ifEmpty { joinError }
                    if (err.isNotEmpty()) {
                        Text(
                            text = err,
                            style = MaterialTheme.typography.bodyMedium,
                            color = WordDuelDanger,
                            textAlign = TextAlign.Center,
                        )
                    }
                }
            } else {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(20.dp),
                ) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(22.dp, Alignment.CenterHorizontally),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        ConfigToken(
                            label = "TIMER",
                            value = if (soloTurnSeconds == 0) "RELAXED" else "${soloTurnSeconds}S",
                            valueColor = MaterialTheme.colorScheme.onSurface,
                            onClick = { soloTurnSeconds = cycleTurn(soloTurnSeconds) },
                        )
                        ConfigToken(
                            label = "RULE",
                            value = soloMode.label.uppercase(),
                            valueColor = if (soloMode == GameMode.ELIMINATION) {
                                MaterialTheme.colorScheme.primary
                            } else {
                                WordDuelGo
                            },
                            onClick = {
                                soloMode = if (soloMode == GameMode.ELIMINATION) {
                                    GameMode.PENALTY
                                } else {
                                    GameMode.ELIMINATION
                                }
                            },
                        )
                    }

                    ArcadeActionButton(
                        label = "PRESS START",
                        enabled = connected,
                        containerColor = WordDuelGo,
                        contentColor = WordDuelOnGo,
                        onClick = {
                            val trimmed = name.trim().ifEmpty { "Player" }
                            onStartSolo(trimmed, soloTurnSeconds, soloMode)
                        },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
        }

        Spacer(Modifier.height(26.dp))

        // Always-accessible Rules Link
        Text(
            text = "HOW TO PLAY & SCORING",
            style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 2.sp),
            color = WordDuelWarn,
            textDecoration = TextDecoration.Underline,
            modifier = Modifier
                .clickable(onClick = onOpenRules)
                .padding(horizontal = 12.dp, vertical = 6.dp),
        )

        Spacer(Modifier.height(12.dp))
    }
}

@Composable
private fun ConfigToken(
    label: String,
    value: String,
    valueColor: Color,
    onClick: () -> Unit,
) {
    val muted = MaterialTheme.colorScheme.onSurfaceVariant
    Text(
        text = buildAnnotatedString {
            withStyle(SpanStyle(color = muted)) { append("$label: ") }
            withStyle(SpanStyle(color = valueColor)) { append(value) }
        },
        style = MaterialTheme.typography.labelLarge.copy(letterSpacing = 1.sp),
        modifier = Modifier
            .clickable(onClick = onClick)
            .padding(vertical = 4.dp),
    )
}

@Composable
internal fun ArcadeUnderlineField(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    textColor: Color,
    modifier: Modifier = Modifier,
    capitalization: KeyboardCapitalization = KeyboardCapitalization.None,
    keyboardType: KeyboardType = KeyboardType.Text,
    letterSpacingSp: Float = 1.8f,
) {
    val lineColor = MaterialTheme.colorScheme.outlineVariant
    val placeholderColor = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f)
    Column(modifier = modifier) {
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            singleLine = true,
            cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
            textStyle = MaterialTheme.typography.titleLarge.copy(
                color = textColor,
                textAlign = TextAlign.Center,
                letterSpacing = letterSpacingSp.sp,
            ),
            keyboardOptions = KeyboardOptions(
                capitalization = capitalization,
                keyboardType = keyboardType,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp),
            decorationBox = { innerTextField ->
                Box(contentAlignment = Alignment.Center) {
                    if (value.isEmpty()) {
                        Text(
                            text = placeholder,
                            style = MaterialTheme.typography.titleLarge.copy(
                                color = placeholderColor,
                                letterSpacing = letterSpacingSp.sp,
                            ),
                            textAlign = TextAlign.Center,
                            maxLines = 1,
                        )
                    }
                    innerTextField()
                }
            },
        )
        HorizontalDivider(thickness = 2.dp, color = lineColor)
    }
}

@Composable
internal fun ArcadeActionButton(
    label: String,
    enabled: Boolean,
    containerColor: Color,
    contentColor: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    borderColor: Color? = null,
) {
    val interaction = remember { MutableInteractionSource() }
    val shape = RoundedCornerShape(4.dp)
    Box(
        modifier = modifier
            .alpha(if (enabled) 1f else 0.45f)
            .pressScale(interaction),
    ) {
        // Hard arcade bottom shadow matching .wd-arc-btn
        Box(
            modifier = Modifier
                .matchParentSize()
                .offset(y = 3.dp)
                .background(Color.Black.copy(alpha = 0.45f), shape),
        )
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(containerColor, shape)
                .then(if (borderColor != null) Modifier.border(2.dp, borderColor, shape) else Modifier)
                .clickable(
                    enabled = enabled,
                    interactionSource = interaction,
                    indication = null,
                    onClick = onClick,
                )
                .padding(horizontal = 16.dp, vertical = 13.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.titleMedium.copy(letterSpacing = 2.sp),
                color = contentColor,
                maxLines = 1,
                softWrap = false,
            )
        }
    }
}
