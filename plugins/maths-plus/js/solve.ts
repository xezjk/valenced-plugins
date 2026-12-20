const additionSigns: string[] = ["+", "＋", "⊕"];
const subtractionSigns: string[] = ["-", "−", "－", "–", "—"];
const multiplicationSigns: string[] = ["x", "X", "×", "·", "⋅", "*"];
const divisionSigns: string[] = ["/", "÷", "⁄", "∕", ":"];

const constants: Record<string, number> = {
    pi: Math.PI,
    π: Math.PI,
    e: Math.E,
    tau: Math.PI * 2,
    τ: Math.PI * 2,
    infinity: Infinity,
    "∞": Infinity,
    undefined: NaN,
    nan: NaN,
    indeterminate: NaN,
    undetermined: NaN
};

const functions: Record<string, (n: number) => number> = {
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    qdrt: n => {
        if (n < 0) throw new Error("Invalid fourth root")
        return Math.sqrt(Math.sqrt(n))
    },

    sin: n => Math.sin(n * Math.PI / 180),
    cos: n => Math.cos(n * Math.PI / 180),
    tan: n => Math.tan(n * Math.PI / 180),

    asin: n => Math.asin(n) * 180 / Math.PI,
    acos: n => Math.acos(n) * 180 / Math.PI,
    atan: n => Math.atan(n) * 180 / Math.PI,

    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,

    log: Math.log10,
    log10: Math.log10,
    ln: Math.log,

    abs: Math.abs,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    trunc: Math.trunc,

    exp: Math.exp,
    sign: Math.sign
};

const superscripts: Record<string, string> = {
    "⁰": "0", "¹": "1", "²": "2", "³": "3",
    "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7",
    "⁸": "8", "⁹": "9"
};

function gamma(z: number): number {
    const p = [
        676.5203681218851,
        -1259.1392167224028,
        771.3234287776531,
        -176.6150291621406,
        12.507343278686905,
        -0.13857109526572012,
        9.984369578019572e-6,
        1.5056327351493116e-7
    ];

    if (Number.isInteger(z) && z <= 0) {
        return Infinity;
    }

    if (z < 0.5) {
        return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    }

    z -= 1;

    let x = 0.9999999999998099;

    for (let i = 0; i < p.length; i++) {
        x += p[i] / (z + i + 1);
    }

    const t = z + p.length - 0.5;

    return Math.sqrt(2 * Math.PI) *
        Math.pow(t, z + 0.5) *
        Math.exp(-t) * x;
}

function factorial(n: number, step = 1): number {
    if (!Number.isFinite(n) || n < 0 || n > 170 || step < 1) {
        throw new Error("Invalid factorial");
    }

    if (step === 1) {
        if (Number.isInteger(n)) {
            let result = 1;

            for (let i = 2; i <= n; i++) {
                result *= i;
            }

            return result;
        }

        return gamma(n + 1);
    }

    if (!Number.isInteger(n)) {
        throw new Error("Multifactorial requires an integer");
    }

    let result = 1;

    for (let i = n; i > 1; i -= step) {
        result *= i;
    }

    return result;
}

function subfactorial(n: number): number {
    if (!Number.isInteger(n) || n < 0) {
        throw new Error("Invalid subfactorial");
    }

    if (n === 0) return 1;
    if (n === 1) return 0;

    let a = 1;
    let b = 0;

    for (let i = 2; i <= n; i++) {
        const next = (i - 1) * (a + b);
        a = b;
        b = next;
    }

    return b;
}

function termial(n: number): number {
    return n * (n + 1) / 2;
}

function solveExpression(expression: string): number {
    let source = expression
        .replace(/[\({]/g, "(")
        .replace(/[\)}]/g, ")")
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, match =>
            "^" + [...match].map(char => superscripts[char]).join("")
        );

    for (const sign of additionSigns) {
        if (sign !== "+") source = source.replaceAll(sign, "+");
    }

    for (const sign of subtractionSigns) {
        if (sign !== "-") source = source.replaceAll(sign, "-");
    }

    for (const sign of multiplicationSigns) {
        if (sign !== "*") source = source.replaceAll(sign, "*");
    }

    for (const sign of divisionSigns) {
        if (sign !== "/") source = source.replaceAll(sign, "/");
    }

    source = source.replace(/\*\*/g, "^");

    const tokens = source.match(
        /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[a-zA-Z]+|[πΠτ∞√∛∜^+\-*/%()!?|]/g
    );

    if (!tokens || source.replace(/\s/g, "") !== tokens.join("")) {
        throw new Error("Invalid expression");
    }

    const parsedTokens: string[] = [];
    let insideAbsolute = false;
    let previousWasClosingPipe = false;
    let previousBangWasPrefix = false;

    for (const token of tokens) {
        const previous = parsedTokens[parsedTokens.length - 1];

        const previousEndsValue = previous !== undefined && (
            /^\d/.test(previous) ||
            previous in constants ||
            previous === ")" ||
            (previous === "!" && !previousBangWasPrefix) ||
            (previous === "|" && previousWasClosingPipe)
        );

        const currentStartsValue =
            /^\d/.test(token) ||
            token in constants ||
            token in functions ||
            token === "(" ||
            token === "√" ||
            token === "∛" ||
            token === "∜" ||
            (token === "|" && !insideAbsolute);

        const currentBangIsPrefix =
            token === "!" && !previousEndsValue;

        if (
            previousEndsValue &&
            currentStartsValue &&
            !(previous in functions && token === "(")
        ) {
            parsedTokens.push("*");
        }

        if (token === "|") {
            insideAbsolute = !insideAbsolute;
            previousWasClosingPipe = insideAbsolute === false;
        } else {
            previousWasClosingPipe = false;
        }

        previousBangWasPrefix = currentBangIsPrefix;
        parsedTokens.push(token);
    }

    let position = 0;

    function peek(): string | undefined {
        return parsedTokens[position];
    }

    function consume(): string {
        return parsedTokens[position++];
    }

    function parseExpression(): number {
        let result = parseTerm();

        while (peek() === "+" || peek() === "-") {
            const operator = consume();
            const right = parseTerm();

            result = operator === "+"
                ? result + right
                : result - right;
        }

        return result;
    }

    function parseTerm(): number {
        let result = parseUnary();

        while (["*", "/", "%"].includes(peek() ?? "")) {
            const operator = consume();
            const right = parseUnary();

            if (operator === "*") result *= right;
            if (operator === "/") result /= right;
            if (operator === "%") result %= right;
        }

        return result;
    }

    function parseUnary(): number {
        if (peek() === "+") {
            consume();
            return parseUnary();
        }

        if (peek() === "-") {
            consume();
            return -parseUnary();
        }

        return parsePower();
    }

    function parsePower(): number {
        const base = parsePostfix();

        if (peek() === "^") {
            consume();
            return base ** parseUnary();
        }

        return base;
    }

    function parsePostfix(): number {
        let result = parsePrimary();

        while (peek() === "!" || peek() === "?") {
            if (peek() === "?") {
                consume();
                result = termial(result);
                continue;
            }

            let count = 0;

            while (peek() === "!") {
                consume();
                count++;
            }

            result = factorial(result, count);
        }

        return result;
    }

    function parsePrimary(): number {
        const token = peek();

        if (token === "!") {
            consume();
            return subfactorial(parsePrimary());
        }

        if (!token) {
            throw new Error("Unexpected end of expression");
        }

        if (token === "|") {
            consume();

            const value = parseExpression();

            if (consume() !== "|") {
                throw new Error("Missing closing absolute value pipe");
            }

            return Math.abs(value);
        }

        if (token === "√" || token === "∛" || token === "∜") {
            consume();

            const value = parseUnary();

            if (token === "√") {
                if (value < 0) throw new Error("Invalid square root");
                return Math.sqrt(value);
            }

            if (token === "∛") {
                return Math.cbrt(value);
            }

            if (value < 0) throw new Error("Invalid fourth root");
            return Math.sqrt(Math.sqrt(value));
        }

        if (token === "(") {
            consume();

            const result = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing closing parenthesis");
            }

            return result;
        }

        if (/^\d/.test(token) || /^\.\d/.test(token)) {
            return Number(consume());
        }

        if (token in constants) {
            consume();
            return constants[token];
        }

        if (token in functions) {
            const name = consume();

            if (consume() !== "(") {
                throw new Error(`${name} requires parentheses`);
            }

            const value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing closing parenthesis");
            }

            return functions[name](value);
        }

        throw new Error("Unexpected token: " + token);
    }

    const result = parseExpression();

    if (position !== parsedTokens.length) {
        throw new Error("Unexpected token: " + peek());
    }

    return result;
}

export default function solve(content: string): string {
    return content.replace(/<<(.*?)>>/g, (match, expression: string) => {
        try {
            return String(solveExpression(expression));
        } catch {
            return match;
        }
    });
}
