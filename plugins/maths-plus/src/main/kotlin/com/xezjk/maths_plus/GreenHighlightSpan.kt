package com.xezjk.maths_plus

import android.graphics.Color
import android.text.TextPaint
import android.text.style.CharacterStyle

internal interface MathsPlusSpan {
    val key: String
}

internal class GreenHighlightSpan :
    CharacterStyle(), MathsPlusSpan {

    override val key = "maths-plus-green"

    override fun updateDrawState(tp: TextPaint) {
        tp.bgColor = Color.rgb(22, 101, 52)
        tp.color = Color.WHITE
    }
}