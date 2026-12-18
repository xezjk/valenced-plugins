@file:JvmName("MathsPlus")

package com.xezjk.maths_plus

import app.valenced.plugins.plugin

val mathsPlus = plugin {
    var highlighter: BracketHighlighter? = null

    start {
        highlighter = BracketHighlighter(this)
    }

    stop {
        highlighter?.dispose()
        highlighter = null
    }
}