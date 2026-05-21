import { _decorator, Component, Animation, Node, UIOpacity } from "cc";
const { ccclass, property } = _decorator;

export enum PlayerAnimState {
    IDLE = "idle",
    WALK = "walk",
    JUMP = "jump",
    BIG_IDLE = "bigIdle",
    BIG_WALK = "bigWalk",
    BIG_JUMP = "bigJump",
    DEAD = "dead"
}

export enum PlayerState {
    DEAD,
    SMALL,
    BIG
}

@ccclass("PlayerAnimator")
export class PlayerAnimator extends Component {
    @property(Animation)
    private animation: Animation | null = null;

    private playerNode: Node | null = null;

    private _curPlayerState: PlayerState = PlayerState.SMALL;
    private _curState: PlayerAnimState = PlayerAnimState.IDLE;

    private walkThreshold: number = 0.5;

    private _flashInterval: number = 0.1;

    protected onLoad(): void {
        if (!this.animation) {
            console.warn("PlayerAnimator: Animation component is not assigned.");
        }
        this.playerNode = this.animation.node;

        const allClips = this.animation.clips;

        allClips.forEach(clip => {
            if (clip) {
                console.log("動畫名稱:", clip.name);
            }
        });

    }

    public tick(vx: number, _vy: number, isGrounded: boolean): void {
        this.updateFlip(vx);
        this.updateState(vx, isGrounded);
    }

    public playHit(): void {
        if (!this.animation) {
            console.warn("PlayerAnimator: Animation component is not assigned.");
            return;
        }

    }

    public startInvincibleEffect(): void {
        let visible = true;
        this.schedule(() => {
            visible = !visible;
            const uiOpacity = this.playerNode.getComponent(UIOpacity);
            if (uiOpacity) {
                uiOpacity.opacity = visible ? 255 : 0;
            }

        }, this._flashInterval);
    }

    public stopInvincibleEffect(): void {
        this.unscheduleAllCallbacks();
        if (this.playerNode) {
            const uiOpacity = this.playerNode.getComponent(UIOpacity);
            if (uiOpacity) {
                uiOpacity.opacity = 255;
            }
        }
    }

    get curPlayerState(): PlayerState {
        return this._curPlayerState;
    }

    private updateFlip(vx: number) {
        if (!this.playerNode) {
            return;
        }
        if (vx > this.walkThreshold) {
            this.playerNode.setScale(1, 1, 1);
        } else if (vx < -this.walkThreshold) {
            this.playerNode.setScale(-1, 1, 1);
        }
    }

    public changePlayerState(newState: PlayerState): void {
        if (newState === this._curPlayerState) return;
        this._curPlayerState = newState;
    }

    private determineState(vx: number, isGrounded: boolean): PlayerAnimState {
        if (this._curPlayerState === PlayerState.DEAD) {
            return PlayerAnimState.DEAD;
        }

        if (!isGrounded) {
            switch (this._curPlayerState) {
                case PlayerState.SMALL:
                    return PlayerAnimState.JUMP;
                case PlayerState.BIG:
                    return PlayerAnimState.BIG_JUMP;
            }
        }
        if (Math.abs(vx) > this.walkThreshold) {
            switch (this._curPlayerState) {
                case PlayerState.SMALL:
                    return PlayerAnimState.WALK;
                case PlayerState.BIG:
                    return PlayerAnimState.BIG_WALK;
            }
        }

        switch (this._curPlayerState) {
            case PlayerState.SMALL:
                return PlayerAnimState.IDLE;
            case PlayerState.BIG:
                return PlayerAnimState.BIG_IDLE;
        }
    }

    private updateState(vx: number, isGrounded: boolean): void {
        const next = this.determineState(vx, isGrounded);
        if (next === this._curState) return;

        this._curState = next;
        this.playClip(next);
    }

    private playClip(state: PlayerAnimState): void {
        if (!this.animation) {
            console.warn("PlayerAnimator: Animation component is not assigned.");
            return;
        }
        const clip = this.animation.getState(state);
        if (!clip) {
            console.warn(`PlayerAnimator: clip "${state}" not found in Animation component.`);
            return;
        }
        this.animation.play(state);
    }

}