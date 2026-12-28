Generics have a reputation. The error messages are intimidating, the angle brackets pile up, and half the examples online look like they're trying to prove a point. But at their heart, generics are just a way to write code that works with many types without giving up type safety.

These six small steps build real intuition — no type-level puzzles required.

## 1. Start with the problem generics solve

Without generics, a helper that returns its argument has to choose between accuracy and flexibility:

~~~ts
function first(items: string[]): string {
  return items[0];
}
~~~

That only works for strings. If you reach for `any`, you lose every benefit TypeScript gives you:

~~~ts
function first(items: any[]): any {
  return items[0];
}
~~~

Generics let you describe the relationship between the input and the output — "whatever type the array holds, that's what comes out."

## 2. Add a type parameter

A type parameter is a placeholder that TypeScript fills in when you call the function.

~~~ts
function first<T>(items: T[]): T {
  return items[0];
}

const n = first([1, 2, 3]);         // number
const s = first(["a", "b", "c"]);   // string
~~~

You rarely need to pass `<T>` yourself. TypeScript *infers* it from the argument, which is why generics feel invisible when they're written well.

## 3. Use constraints to make promises

Sometimes your function needs more than "any type." Maybe it needs something with a `.length`. That's what `extends` is for:

~~~ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest("hello", "hi");       // string
longest([1, 2, 3], [4]);      // number[]
// longest(10, 20);           // Error: number has no .length
~~~

Think of a constraint as a promise to the caller: "I won't do anything with your type that requires more than this."

## 4. Let inference work for you

If TypeScript can figure out the type, don't spell it out. Over-annotating makes code noisy and sometimes makes types worse.

~~~ts
// Fine, but unnecessary
const ids = new Map<string, number>();

// Usually cleaner — the type comes from the arguments
const ids = new Map([["alice", 1]]);
~~~

Good generic APIs have defaults and inference paths so that the common case needs no explicit types at all.

## 5. Practice with real component shapes

Generics shine in reusable components and hooks:

~~~tsx
type Option<T> = { label: string; value: T };

function Select<T>({
  options,
  onChange,
}: {
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <select onChange={(e) => onChange(options[Number(e.target.value)].value)}>
      {options.map((option, index) => (
        <option key={index} value={index}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
~~~

Pass in `{ label: "Design", value: "design" }` options and `onChange` receives a string. Pass in IDs and it receives a number. One component, fully typed.

## 6. Know when to stop

If you need recursion or three levels of conditional types to describe something your team won't read, you've crossed from helpful into clever. That's the point to reach for a simpler type, or a plain `unknown` with a runtime check.

> The best generic types are obvious at the call site and boring at the definition.

Generics reward practice. Start by adding one type parameter to a helper you've already written, substitute a type for a `T`, and notice how the compiler guides you. Intuition arrives faster than you'd expect.
