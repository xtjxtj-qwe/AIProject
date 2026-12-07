"""Minimal local pass-through stub for the optional wetext frontend.

The real wetext resource requires a ModelScope account and returned HTTP 403
in this environment. CosyVoice imports Normalizer at construction time; this
stub only prevents the download retry storm and returns text unchanged. It is
NOT a text normalizer and must be documented as a test limitation.
"""


class Normalizer:
    def __init__(self, *args, **kwargs):
        pass

    def normalize(self, text):
        return text
