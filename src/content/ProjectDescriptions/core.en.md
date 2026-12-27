## Shared contracts

The packages don't know each other directly. They talk through the contracts defined here. Dependencies go one way: the game knows Game Systems, and Game Systems knows Core.

## Infrastructure

Event passing, logging and the common frame for editor tools live in one place.

## Requirements

Unity 6 (6000.0) or newer. It needs nothing beyond Unity's own modules.
