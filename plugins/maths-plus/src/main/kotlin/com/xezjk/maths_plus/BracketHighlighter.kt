package com.xezjk.maths_plus

import android.text.Editable
import android.text.Spanned
import android.text.TextWatcher
import android.widget.TextView
import android.os.Handler
import android.os.Looper
import app.valenced.plugins.PluginScope
import java.util.WeakHashMap

private const val CHAT_INPUT =
    "com.discord.chat.input.views.DCDChatInput"

private class Wanted(
    val start: Int,
    val end: Int,
    val span: MathsPlusSpan
) {
    val id = "${span.key}@$start-$end"
}

internal class BracketHighlighter(
    private val scope: PluginScope
) {
    private val mainHandler = Handler(Looper.getMainLooper())

    private val watchers = WeakHashMap<TextView, TextWatcher>()

    private val chatInputClass =
        runCatching {
            scope.classLoader.loadClass(CHAT_INPUT)
        }.getOrElse {
            error("$CHAT_INPUT not found")
        }

    private val unhooks = listOf(
        hookMethod(
            TextView::class.java.getDeclaredMethod(
                "onTextChanged",
                CharSequence::class.java,
                Int::class.javaPrimitiveType,
                Int::class.javaPrimitiveType,
                Int::class.javaPrimitiveType
            ),
            after = ::onTextChanged
        )
    )

    private fun find(text: String): List<Wanted> {
        return Regex("<<(.*?)>>")
            .findAll(text)
            .map { match ->
                Wanted(
                    match.range.first,
                    match.range.last + 1,
                    GreenHighlightSpan()
                )
            }
            .toList()
    }

    private fun restyle(view: TextView, text: Editable) {
        runCatching {
            val wanted = find(text.toString())
                .associateBy { it.id }

            val existing = HashSet<String>()

            for (span in text.getSpans(
                0,
                text.length,
                MathsPlusSpan::class.java
            )) {
                val id =
                    "${span.key}@${text.getSpanStart(span)}-${text.getSpanEnd(span)}"

                if (id in wanted && id !in existing) {
                    existing.add(id)
                } else {
                    text.removeSpan(span)
                }
            }

            for ((id, item) in wanted) {
                if (id in existing || item.end > text.length) continue

                text.setSpan(
                    item.span,
                    item.start,
                    item.end,
                    Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                )
            }
        }.onFailure {
            scope.log.w("Maths+ highlighting failed: $it")
        }
    }

    private fun clear(view: TextView) {
        val text = view.text as? Editable ?: return

        for (span in text.getSpans(
            0,
            text.length,
            MathsPlusSpan::class.java
        )) {
            text.removeSpan(span)
        }
    }

    private fun onTextChanged(param: HookParam) {
        val view = param.thisObject as? TextView ?: return

        if (view.javaClass !== chatInputClass) return
        if (watchers.containsKey(view)) return

        val watcher = object : TextWatcher {
            override fun beforeTextChanged(
                s: CharSequence?,
                start: Int,
                count: Int,
                after: Int
            ) = Unit

            override fun onTextChanged(
                s: CharSequence?,
                start: Int,
                before: Int,
                count: Int
            ) = Unit

            override fun afterTextChanged(s: Editable) {
                restyle(view, s)
            }
        }

        view.addTextChangedListener(watcher)
        watchers[view] = watcher

        (view.text as? Editable)?.let {
            restyle(view, it)
        }
    }

    fun dispose() {
        for (unhook in unhooks) {
            unhook.unhook()
        }

        mainHandler.post {
            for ((view, watcher) in watchers.entries.toList()) {
                runCatching {
                    view.removeTextChangedListener(watcher)
                    clear(view)
                }
            }

            watchers.clear()
        }
    }
}