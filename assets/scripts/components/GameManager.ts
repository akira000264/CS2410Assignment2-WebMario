import { _decorator, Component, Label, director } from "cc";
import { GameEvents, GameEvent } from "../core/GameEvents";
const { ccclass, property } = _decorator;

@ccclass("GameManager")
export class GameManager extends Component {

    @property(Label)
    livesLabel: Label | null = null;

    @property(Label)
    scoreLabel: Label | null = null;

    @property(Label)
    timerLabel: Label | null = null;

    @property
    initLives: number = 3;

    @property
    timeLimit: number = 300;

    @property
    gameOverScene: string = "GameOver";

    private _lives: number = 3;
    private _score: number = 0;
    private _time: number = 300;
    private _timerRunning: boolean = true;

    onLoad() {
        this._lives = this.initLives;
        this._score = 0;
        this._time = this.timeLimit;

        GameEvents.on(GameEvent.PLAYER_DEAD, this.onPlayerDead, this);
        GameEvents.on(GameEvent.ADD_SCORE, this.onAddScore, this);
        GameEvents.on(GameEvent.TIME_UP, this.onTimeUp, this);

        this.updateUI();
    }

    onDestroy() {
        GameEvents.off(GameEvent.PLAYER_DEAD, this.onPlayerDead, this);
        GameEvents.off(GameEvent.ADD_SCORE, this.onAddScore, this);
        GameEvents.off(GameEvent.TIME_UP, this.onTimeUp, this);
    }

    update(dt: number) {
        if (!this._timerRunning) return;

        this._time -= dt;
        if (this._time <= 0) {
            this._time = 0;
            this._timerRunning = false;
            GameEvents.emit(GameEvent.TIME_UP);
        }
        this.updateTimerLabel();
    }

    private onPlayerDead(respawnCallback: () => void): void {
        this._lives--;
        this.updateLivesLabel();

        if (this._lives <= 0) {
            this.scheduleOnce(() => {
                director.loadScene(this.gameOverScene);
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
        // 時間到視同死亡
        GameEvents.emit(GameEvent.PLAYER_DEAD, () => { });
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