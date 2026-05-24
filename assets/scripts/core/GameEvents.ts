import { EventTarget } from "cc";

export const GameEvents = new EventTarget();

export enum GameEvent {
    PLAYER_DEAD = "player_dead",
    ADD_SCORE = "add_score",
    PLAYER_RESPAWN = "player_respawn",
    TIME_UP = "time_up",
}