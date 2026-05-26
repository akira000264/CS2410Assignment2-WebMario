import { _decorator, Component, AudioSource, AudioClip, game } from "cc";
import { GameEvents, GameEvent } from "../core/GameEvents";
const { ccclass, property } = _decorator;

export enum SFX {
    JUMP,
    COIN,
    STOMP,
    KICK,
    POWER_UP,
    POWER_UP_APPEAR,
    POWER_DOWN,
    LOSE_ONE_LIFE,
    RESERVE,
}

@ccclass("AudioManager")
export class AudioManager extends Component {

    private static _instance: AudioManager | null = null;

    public static get instance(): AudioManager | null {
        return AudioManager._instance;
    }

    @property(AudioSource)
    bgmSource: AudioSource | null = null;

    @property(AudioSource)
    sfxSource: AudioSource | null = null;

    @property(AudioClip)
    bgm1: AudioClip | null = null;

    @property(AudioClip)
    bgm2: AudioClip | null = null;

    @property(AudioClip)
    bgm3: AudioClip | null = null;

    @property(AudioClip)
    bgmLevelClear: AudioClip | null = null;

    @property(AudioClip)
    bgmGameOver: AudioClip | null = null;

    @property(AudioClip)
    sfxJump: AudioClip | null = null;

    @property(AudioClip)
    sfxCoin: AudioClip | null = null;

    @property(AudioClip)
    sfxStomp: AudioClip | null = null;

    @property(AudioClip)
    sfxKick: AudioClip | null = null;

    @property(AudioClip)
    sfxPowerUp: AudioClip | null = null;

    @property(AudioClip)
    sfxPowerUpAppear: AudioClip | null = null;

    @property(AudioClip)
    sfxPowerDown: AudioClip | null = null;

    @property(AudioClip)
    sfxLoseOneLife: AudioClip | null = null;

    @property(AudioClip)
    sfxReserve: AudioClip | null = null;

    onLoad() {
        if (AudioManager._instance && AudioManager._instance !== this) {
            this.node.destroy();
            return;
        }
        AudioManager._instance = this;

        GameEvents.on(GameEvent.GOAL_REACHED, this.onGoalReached, this);
        GameEvents.on(GameEvent.PLAYER_DEAD, this.onPlayerDead, this);
        GameEvents.on(GameEvent.GAME_OVER, this.onGameOver, this);
    }

    onDestroy() {
        if (AudioManager._instance === this) {
            AudioManager._instance = null;
        }
        GameEvents.off(GameEvent.GOAL_REACHED, this.onGoalReached, this);
        GameEvents.off(GameEvent.PLAYER_DEAD, this.onPlayerDead, this);
        GameEvents.off(GameEvent.GAME_OVER, this.onGameOver, this);
    }


    public playBGM(clip: AudioClip, force: boolean = false): void {
        if (!this.bgmSource || !clip) return;
        if (!force && this.bgmSource.clip === clip && this.bgmSource.playing) return;

        this.bgmSource.clip = clip;
        this.bgmSource.loop = true;
        this.bgmSource.play();
    }

    public stopBGM(): void {
        this.bgmSource?.stop();
    }

    public pauseBGM(): void {
        this.bgmSource?.pause();
    }

    public resumeBGM(): void {
        this.bgmSource?.play();
    }


    public playSFX(sfx: SFX): void {
        const clip = this.getSFXClip(sfx);
        if (!this.sfxSource || !clip) return;

        this.sfxSource.playOneShot(clip);
    }


    public static playSFX(sfx: SFX): void {
        AudioManager._instance?.playSFX(sfx);
    }

    public static playBGM(clip: AudioClip, force: boolean = false): void {
        AudioManager._instance?.playBGM(clip, force);
    }

    public static stopBGM(): void {
        AudioManager._instance?.stopBGM();
    }


    private onGoalReached(): void {
        this.stopBGM();
        if (this.bgmLevelClear) {
            if (!this.bgmSource) return;
            this.bgmSource.clip = this.bgmLevelClear;
            this.bgmSource.loop = false;
            this.bgmSource.play();
        }
    }

    private onPlayerDead(): void {
        if (this.sfxLoseOneLife) {
            if (!this.sfxSource) return;
            this.playSFX(SFX.LOSE_ONE_LIFE);
        }
    }

    private onGameOver(): void {
        this.stopBGM();
        if (this.bgmGameOver) {
            if (!this.bgmSource) return;
            this.bgmSource.clip = this.bgmGameOver;
            this.bgmSource.loop = true;
            this.bgmSource.play();
        }
    }


    private getSFXClip(sfx: SFX): AudioClip | null {
        switch (sfx) {
            case SFX.JUMP: return this.sfxJump;
            case SFX.COIN: return this.sfxCoin;
            case SFX.STOMP: return this.sfxStomp;
            case SFX.KICK: return this.sfxKick;
            case SFX.POWER_UP: return this.sfxPowerUp;
            case SFX.POWER_UP_APPEAR: return this.sfxPowerUpAppear;
            case SFX.POWER_DOWN: return this.sfxPowerDown;
            case SFX.LOSE_ONE_LIFE: return this.sfxLoseOneLife;
            case SFX.RESERVE: return this.sfxReserve;
            default: return null;
        }
    }
}