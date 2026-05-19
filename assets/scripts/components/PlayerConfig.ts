import { _decorator, Component } from "cc";

const { ccclass, property } = _decorator;

@ccclass("PlayerConfig")
export class PlayerConfig extends Component {
    @property maxSpeed: number = 90;
    @property acceleration: number = 25;
    @property friction: number = 0.5;

    @property jumpInitialVel: number = 25;
    @property jumpHoldAccel: number = 45;
    @property jumpHoldMaxTime: number = 0.22;
    @property riseGravity: number = 60;
    @property fallGravity: number = 150;
    @property maxFallSpeed: number = -120;
}
