# Phụ lục E. Cây thư mục hai kho mã

## E.1 `Mybipedal_rl_lab`

```
Mybipedal_rl_lab/
├── README.md, LICENSE (Apache-2.0), NOTICE
├── .github/workflows/ci.yml
├── doc/gifs/                                   # gif robot thật và Isaac Sim
├── exts/bipedal_locomotion/
│   ├── setup.py, pyproject.toml, config/extension.toml
│   └── bipedal_locomotion/
│       ├── actuators/
│       │   ├── actuator_cfg.py                 # DelayedImplicitActuatorCfg
│       │   └── actuator_pd.py                  # DelayedImplicitActuator
│       ├── assets/
│       │   ├── config/
│       │   │   ├── solefoot_mybipedal_cfg.py   # (chính) robot SF: URDF, tư thế, động cơ
│       │   │   └── wheelfoot_mybipedal_cfg.py  # biến thể chân bánh xe
│       │   └── usd/SF_MYBIPEDAL/
│       │       ├── meshes/                     # 22 STL
│       │       ├── urdf/mybipedal_real_normalized_rev.urdf   # (chính) được dùng
│       │       ├── urdf/mybipedal_real_rev.urdf
│       │       └── xml/mrbombastic.xml         # (dễ nhầm) trục khác URDF
│       ├── tasks/locomotion/
│       │   ├── agents/mybipedal_rsl_rl_ppo_cfg.py         # (chính) PPO, encoder
│       │   ├── cfg/SF_MYBIPEDAL/mybipedal_base_env_cfg.py # (chính) cảnh, lệnh, quan sát, thưởng…
│       │   ├── cfg/WF_MYBIPEDAL/...
│       │   ├── mdp/
│       │   │   ├── commands/gait_command.py, commands_cfg.py
│       │   │   ├── observations.py, rewards.py, events.py, curriculums.py
│       │   └── robots/
│       │       ├── __init__.py                 # (chính) đăng ký task Gym
│       │       ├── solefoot_mybipedal_env_cfg.py  # BaseEnv, BlindFlat, Play
│       │       └── wheelfoot_mybipedal_env_cfg.py
│       └── utils/
│           ├── keyboard.py                     # lái bằng bàn phím
│           └── wrappers/rsl_rl/rl_mlp_cfg.py   # EncoderCfg, hàm xuất ONNX/JIT
├── rsl_rl/                                     # bản fork RSL-RL v2.0.1
│   ├── CHANGES_VS_UPSTREAM.md
│   └── rsl_rl/{algorithm/ppo.py, modules/{actor_critic,mlp_encoder}.py,
│               runner/on_policy_runner.py, storage/rollout_storage.py, env/vec_env.py}
└── scripts/rsl_rl/
    ├── train.py, play.py, play_control.py, cli_args.py
```

## E.2 `Mybipedal-deploy`

```
Mybipedal-deploy/
├── README.md, README.vi_VN.md, build.sh, url_gitee.bashrc, CMakeLists.txt
├── cmake/GetAimRT.cmake (AimRT v0.9.1), GetGTest.cmake, NamespaceTool.cmake
├── doc/                                        # tài liệu module (một phần còn nội dung X1)
├── tools/plot_joint_tracking.py                # vẽ đồ thị bám khớp từ log
└── src/
    ├── CMakeLists.txt                          # chọn module; oled_module bị tắt
    ├── protocols/my_ros2_proto/msg/{JointCommand,JoyStickData,JoyStickState}.msg
    ├── pkg/pkg1/pkg_main.cc                    # đăng ký 5 module → libpkg1.so
    ├── install/linux/bin/
    │   ├── run_sim.sh, run.sh, run_with_recording.sh, record.sh, can_setup.sh, ros2_setup.sh
    │   └── cfg/mybipedal_cfg_sim.yaml, mybipedal_cfg.yaml   # (chính) cấu hình AimRT
    └── module/
        ├── control_module/
        │   ├── cfg/rl_mybipedal_sim.yaml, rl_mybipedal.yaml  # (chính)
        │   ├── policy/rl_walk_actor{,1}.onnx, rl_walk_encoder{,1}.onnx
        │   ├── src/control_module.cc, rl_controller.cc, pd_controller.cc, utilities.cc
        │   ├── include/control_module/state_machine.h, ...
        │   └── third_party/  (ONNX Runtime 1.19.2, x86-64)
        ├── sim_module/
        │   ├── cfg/sim_mybipedal.yaml
        │   ├── model/mjcf/minibot_flat.xml, robot/mjmodel.xml (chính), robot/minibot_real_rev.xml (dễ nhầm), environment/flat.xml
        │   ├── src/sim_module.cc, simulate.cc, glfw_*.cc
        │   └── third_party/  (MuJoCo)
        ├── joy_stick_module/  (SDL2, qpOASES; cfg/joy_mybipedal.yaml)
        ├── joint_driver_module/  (CAN → Robstride; robstride_controller/ SDK độc lập)
        ├── imu_module/  (DM-IMU-L1, serial)
        └── oled_module/  (không được biên dịch)
```

(chính) = file quan trọng nhất; (dễ nhầm) = file cũ, không dùng.
