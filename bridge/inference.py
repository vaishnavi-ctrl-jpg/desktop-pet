# Modified for AURA: isolated excerpts, see PROVENANCE.md. Apache-2.0.
from typing import Any, Dict
_SAMPLING_OPTION_NAMES = {
    "top_p": "top_p",
    "top_k": "top_k",
    "min_p": "min_p",
    "repetition_penalty": "repeat_penalty",
    "frequency_penalty": "frequency_penalty",
    "presence_penalty": "presence_penalty",
    "stop": "stop",
}


def _ollama_request_options(
    *,
    temperature: float,
    max_tokens: int,
    kwargs: Dict[str, Any],
) -> Dict[str, Any]:
    """Build Ollama ``options`` dict from generate/stream kwargs."""
    options: Dict[str, Any] = {
        "temperature": temperature,
        "num_predict": max_tokens,
    }
    if kwargs.get("num_ctx") is not None:
        options["num_ctx"] = int(kwargs["num_ctx"])
    else:
        options["num_ctx"] = 1024
    if kwargs.get("num_gpu") is not None:
        options["num_gpu"] = int(kwargs["num_gpu"])
    # Unset params stay out of the request so the model's own defaults apply.
    for kwarg, option in _SAMPLING_OPTION_NAMES.items():
        if kwargs.get(kwarg) is not None:
            options[option] = kwargs[kwarg]
    if "stop" in options:
        # Ollama rejects a bare string here.
        stop = options["stop"]
        options["stop"] = [stop] if isinstance(stop, str) else list(stop)
    return options
