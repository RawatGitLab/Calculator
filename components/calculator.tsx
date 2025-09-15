"use client";

import React, { useMemo, useState } from "react";

type Operator = "+" | "-" | "*" | "/";

type Token = { type: "number"; value: number } | { type: "op"; value: Operator } | { type: "paren"; value: "(" | ")" };

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expression.length) {
    const ch = expression[i];
    if (ch === " ") {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = ch;
      i += 1;
      while (i < expression.length && /[0-9.]/.test(expression[i])) {
        numStr += expression[i];
        i += 1;
      }
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
        throw new Error("Invalid number");
      }
      tokens.push({ type: "number", value: parsed });
      continue;
    }
    if (/[+\-*/]/.test(ch)) {
      tokens.push({ type: "op", value: ch as Operator });
      i += 1;
      continue;
    }
    if (ch === "(" || ch === ")") {
      tokens.push({ type: "paren", value: ch });
      i += 1;
      continue;
    }
    throw new Error("Unexpected character: " + ch);
  }
  return tokens;
}

function toRpn(tokens: Token[]): Token[] {
  const out: Token[] = [];
  const stack: Token[] = [];
  const prec: Record<Operator, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };
  for (const t of tokens) {
    if (t.type === "number") {
      out.push(t);
    } else if (t.type === "op") {
      while (
        stack.length > 0 &&
        stack[stack.length - 1].type === "op" &&
        prec[(stack[stack.length - 1] as { type: "op"; value: Operator }).value] >= prec[t.value]
      ) {
        out.push(stack.pop() as Token);
      }
      stack.push(t);
    } else if (t.type === "paren" && t.value === "(") {
      stack.push(t);
    } else if (t.type === "paren" && t.value === ")") {
      while (stack.length > 0 && !(stack[stack.length - 1].type === "paren" && (stack[stack.length - 1] as any).value === "(")) {
        out.push(stack.pop() as Token);
      }
      if (stack.length === 0) throw new Error("Mismatched parentheses");
      stack.pop();
    }
  }
  while (stack.length > 0) {
    const s = stack.pop() as Token;
    if (s.type === "paren") throw new Error("Mismatched parentheses");
    out.push(s);
  }
  return out;
}

function evalRpn(tokens: Token[]): number {
  const stack: number[] = [];
  for (const t of tokens) {
    if (t.type === "number") {
      stack.push(t.value);
    } else if (t.type === "op") {
      const b = stack.pop();
      const a = stack.pop();
      if (a === undefined || b === undefined) throw new Error("Invalid expression");
      let r = 0;
      switch (t.value) {
        case "+":
          r = a + b;
          break;
        case "-":
          r = a - b;
          break;
        case "*":
          r = a * b;
          break;
        case "/":
          if (b === 0) throw new Error("Division by zero");
          r = a / b;
          break;
      }
      stack.push(r);
    }
  }
  if (stack.length !== 1) throw new Error("Invalid expression");
  return stack[0];
}

function safeEvaluate(expression: string): number {
  const tokens = tokenize(expression);
  const rpn = toRpn(tokens);
  return evalRpn(rpn);
}

function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { children, style, ...rest } = props;
  return (
    <button
      {...rest}
      style={{
        height: 56,
        borderRadius: 8,
        border: "1px solid var(--border)",
        background: "var(--card)",
        color: "var(--foreground)",
        fontSize: 18,
        fontWeight: 600,
        cursor: "pointer",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export default function Calculator(): JSX.Element {
  const [expression, setExpression] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const display = useMemo(() => (expression.length ? expression : "0"), [expression]);

  function append(value: string) {
    setError(null);
    setExpression((prev) => {
      if (value === ".") {
        // prevent multiple decimals in current number chunk
        const parts = prev.split(/([+\-*/()])/);
        const last = parts[parts.length - 1] ?? "";
        if (last.includes(".")) return prev;
      }
      return prev + value;
    });
  }

  function clearAll() {
    setExpression("");
    setError(null);
  }

  function backspace() {
    setError(null);
    setExpression((prev) => prev.slice(0, -1));
  }

  function evaluateNow() {
    try {
      if (!expression.trim()) return;
      const result = safeEvaluate(expression);
      const formatted = Number.isFinite(result) ? String(result) : "";
      setExpression(formatted);
      setError(null);
    } catch (e) {
      setError((e as Error).message || "Invalid expression");
    }
  }

  const container: React.CSSProperties = {
    width: 360,
    maxWidth: "100%",
    margin: "40px auto",
    padding: 16,
    background: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
  };

  const grid: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 12,
  };

  return (
    <div style={container}>
      <div
        style={{
          height: 72,
          borderRadius: 8,
          border: "1px solid var(--border)",
          background: "var(--muted)",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          fontSize: 28,
          fontWeight: 700,
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}
        aria-label="display"
      >
        {display}
      </div>

      {error && (
        <div style={{ marginTop: 8, color: "var(--destructive)", minHeight: 20, fontSize: 14 }}>{error}</div>
      )}

      <div style={{ height: 12 }} />

      <div style={grid}>
        <Button onClick={clearAll} style={{ background: "#fee2e2" }} aria-label="clear">
          C
        </Button>
        <Button onClick={backspace} aria-label="backspace">⌫</Button>
        <Button onClick={() => append("(")}>(</Button>
        <Button onClick={() => append(")")}>)</Button>

        <Button onClick={() => append("7")}>7</Button>
        <Button onClick={() => append("8")}>8</Button>
        <Button onClick={() => append("9")}>9</Button>
        <Button onClick={() => append("/")} aria-label="divide">÷</Button>

        <Button onClick={() => append("4")}>4</Button>
        <Button onClick={() => append("5")}>5</Button>
        <Button onClick={() => append("6")}>6</Button>
        <Button onClick={() => append("*")} aria-label="multiply">×</Button>

        <Button onClick={() => append("1")}>1</Button>
        <Button onClick={() => append("2")}>2</Button>
        <Button onClick={() => append("3")}>3</Button>
        <Button onClick={() => append("-")} aria-label="subtract">−</Button>

        <Button onClick={() => append("0")} style={{ gridColumn: "span 2" }}>0</Button>
        <Button onClick={() => append(".")}>.</Button>
        <Button onClick={() => append("+")} aria-label="add">+</Button>

        <Button onClick={evaluateNow} style={{ gridColumn: "span 4", background: "#d1fae5" }} aria-label="equals">
          =
        </Button>
      </div>
    </div>
  );
}
