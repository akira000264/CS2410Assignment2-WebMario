import { EventTarget } from "cc";

export const GameEvents = new EventTarget();

export enum GameEvent {
    PLAYER_DEAD = "player_dead",
    ADD_SCORE = "add_score",
    PLAYER_RESPAWN = "player_respawn",
    TIME_UP = "time_up",
    GOAL_REACHED = "goal_reached",
    GOAL_SCORE_DONE = "goal_score_done",
    GAME_OVER = "game_over",
}

export function clearAllGameEvents() {
    Object.values(GameEvent).forEach(event => {
        GameEvents.targetOff(event);
    });
}