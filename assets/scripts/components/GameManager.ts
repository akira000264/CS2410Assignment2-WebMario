import { _decorator, Component, Label, director } from "cc";
import { GameEvents, GameEvent, clearAllGameEvents } from "../core/GameEvents";
import { AudioManager } from "./AudioManager";
const { ccclass, property } = _decorator;

export enum GameStage {
    WORLD_1_1,
    WORLD_1_2,

}

@ccclass("GameManager")
export class GameManager extends Component {

    @property
    currentStage: GameStage = GameStage.WORLD_1_1;

    @property(Label)
    livesLabel: Label | null = null;

    @property(Label)
    scoreLabel: Label | null = null;

    @property(Label)
    timerLabel: Label | null = null;

    @property(Label)
    finalScoreLabel: Label | null = null;

    @property
    initLives: number = 3;

    @property
    timeLimit: number = 300;

    @property
    gameOverScene: string = "GameOver";

    private _lives: number = 3;
    private _score: number = 0;
    private _finalScore: number = 0;
    private _time: number = 300;
    private _timerRunning: boolean = true;
    private _isGoalCounting: boolean = false;
    private _scoreTimer: number = 0;

    onLoad() {
        this._lives = this.initLives;
        this._score = 0;
        this._time = this.timeLimit;

        GameEvents.on(GameEvent.PLAYER_DEAD, this.onPlayerDead, this);
        GameEvents.on(GameEvent.ADD_SCORE, this.onAddScore, this);
        GameEvents.on(GameEvent.TIME_UP, this.onTimeUp, this);
        GameEvents.on(GameEvent.GOAL_REACHED, this.onGoalReached, this);

        if (this.finalScoreLabel) {
            this.finalScoreLabel.node.active = false;
        }

        this.updateUI();
    }

    start() {
        const audioManager = AudioManager.instance;
        if (this.currentStage === GameStage.WORLD_1_1) {
            audioManager.playBGM(audioManager.bgm2);
        }
        else if (this.currentStage === GameStage.WORLD_1_2) {
            audioManager.playBGM(audioManager.bgm3);
        }
    }

    onDestroy() {
        clearAllGameEvents();
    }

    update(dt: number) {
        // if (!this._timerRunning) return;
        if (this._timerRunning) {
            this._time -= dt;
            if (this._time <= 0) {
                this._time = 0;
                this._timerRunning = false;
                GameEvents.emit(GameEvent.TIME_UP);
            }
        }
        if (this._isGoalCounting) {
            if (this._time <= 0) {
                this._isGoalCounting = false;
                GameEvents.emit(GameEvent.GOAL_SCORE_DONE);
                this._finalScore = this._score + Math.ceil(this._time) * 50;
                if (this.finalScoreLabel) {
                    this.finalScoreLabel.string = `FINALSCORE\n${String(this._finalScore).padStart(6, "0")}`;
                    this.finalScoreLabel.node.active = true;
                }
                this.updateTimerLabel();
                return;
            }
            this._time -= 1;
            this.onAddScore(50);
        }
        this.updateTimerLabel();
    }

    private onPlayerDead(respawnCallback: () => void): void {
        this._lives--;
        this.updateLivesLabel();

        if (this._lives <= 0) {
            this.scheduleOnce(() => {
                director.loadScene(this.gameOverScene);
                GameEvents.emit(GameEvent.GAME_OVER);
            }, 1.5);
        } else {
            this.scheduleOnce(() => {
                respawnCallback();
            }, 1.5);
        }
    }

    private onAddScore(amount: number): void {
        this._score += amount;
        this.updateScoreLabel();
    }

    private onTimeUp(): void {
        GameEvents.emit(GameEvent.GAME_OVER);
        director.loadScene(this.gameOverScene);
    }

    private onGoalReached(): void {
        this.stopTimer();
        this._isGoalCounting = true;
        console.log("Goal reached! Starting goal score counting.");
    }

    public stopTimer(): void {
        this._timerRunning = false;
    }

    private updateUI(): void {
        this.updateLivesLabel();
        this.updateScoreLabel();
        this.updateTimerLabel();
    }

    private updateLivesLabel(): void {
        if (this.livesLabel) {
            this.livesLabel.string = `0${this._lives}`;
        }
    }

    private updateScoreLabel(): void {
        if (this.scoreLabel) {
            this.scoreLabel.string = String(this._score).padStart(6, "0");
        }
    }

    private updateTimerLabel(): void {
        if (this.timerLabel) {
            this.timerLabel.string = String(Math.ceil(this._time)).padStart(3, "0");
        }
    }

    get lives() { return this._lives; }
    get score() { return this._score; }
}