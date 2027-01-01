"""Tool calling by hand: the model asks, OUR code runs the function, the model answers."""

import anthropic

TOOLS = [
    {
        "name": "get_open_jobs",
        "description": "Look up the open jobs for one skill. Use it for any question about vacancies.",
        "strict": True,  # the arguments always match the schema
        "input_schema": {
            "type": "object",
            "properties": {"skill": {"type": "string", "description": "For example: React"}},
            "required": ["skill"],
            "additionalProperties": False,
        },
    }
]
JOBS = {"react": ["Senior Frontend Engineer", "AI Full Stack Engineer"]}


def get_open_jobs(skill: str) -> str:
    return ", ".join(JOBS.get(skill.lower(), [])) or f"No open jobs for {skill}"


def main() -> None:
    client = anthropic.Anthropic()
    messages = [{"role": "user", "content": "Which React jobs are open right now?"}]

    while True:
        # stream() shows the words while they are written
        with client.messages.stream(
            model="claude-opus-5-6", max_tokens=16000, tools=TOOLS, messages=messages
        ) as stream:
            for text in stream.text_stream:
                print(text, end="", flush=True)
            response = stream.get_final_message()

        if response.stop_reason != "tool_use":
            break

        messages.append({"role": "assistant", "content": response.content})
        results = []
        for block in response.content:
            if block.type == "tool_use":
                print(f"\n[our code runs {block.name}({block.input})]")
                results.append(
                    {"type": "tool_result", "tool_use_id": block.id, "content": get_open_jobs(**block.input)}
                )
        messages.append({"role": "user", "content": results})
    print()


if __name__ == "__main__":
    main()
