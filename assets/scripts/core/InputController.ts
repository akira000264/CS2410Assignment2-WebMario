import { input, Input, KeyCode, EventKeyboard } from "cc";

export enum KeyAction {
    NONE = 0,
    LEFT = 1 << 0,  // 0001
    RIGHT = 1 << 1,  // 0010
    JUMP = 1 << 2,  // 0100
    ATTACK = 1 << 3,  // 1000
}

export class InputController {
    private _snooze = false;
    private _currentAction: KeyAction = KeyAction.NONE;
    private _justPressed: KeyAction = KeyAction.NONE;
    private _onKeyDownBound = (e: EventKeyboard) => this.onKeyDown(e);
    private _onKeyUpBound = (e: EventKeyboard) => this.onKeyUp(e);

    constructor() {
        input.on(Input.EventType.KEY_DOWN, this._onKeyDownBound, this);
        input.on(Input.EventType.KEY_UP, this._onKeyUpBound, this);
    }

    destroy() {
        input.off(Input.EventType.KEY_DOWN, this._onKeyDownBound, this);
        input.off(Input.EventType.KEY_UP, this._onKeyUpBound, this);
    }

    public wakeUp() {
        if (this._snooze) {
            this._snooze = false;
        }
    }

    public snooze() {
        this._snooze = true;
    }

    private onKeyDown(event: EventKeyboard) {
        const action = this.keyToAction(event.keyCode);
        this._currentAction |= action;
        this._justPressed |= action;
    }

    private onKeyUp(event: EventKeyboard) {
        this._currentAction &= ~this.keyToAction(event.keyCode);
    }

    private keyToAction(keyCode: KeyCode): KeyAction {
        if (this._snooze) {
            return KeyAction.NONE;
        }
        switch (keyCode) {
            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
                return KeyAction.LEFT;
            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                return KeyAction.RIGHT;
            case KeyCode.KEY_W:
            case KeyCode.ARROW_UP:
                return KeyAction.JUMP;
            case KeyCode.KEY_J:
                return KeyAction.ATTACK;
            default:
                return KeyAction.NONE;
        }
    }

    /** clear justPressed after each frame, so that isJustPressed only returns true for the first frame the key is pressed.
     */
    public tick() {
        this._justPressed = KeyAction.NONE;
    }

    public hasAction(action: KeyAction): boolean {
        return (this._currentAction & action) !== 0;
    }

    public isJustPressed(action: KeyAction): boolean {
        return (this._justPressed & action) !== 0;
    }

    public getActions(): number {
        return this._currentAction;
    }


}