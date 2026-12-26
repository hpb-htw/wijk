mod common;

use common::close;
use wijk::{slerp, squad_evaluate, Quaternion};
use std::f64::consts::FRAC_PI_4;

#[test]
fn rotation_and_slerp() {
    let (s, c) = FRAC_PI_4.sin_cos();
    let q = Quaternion::new(c, 0.0, 0.0, s);
    for p in [q, q.multiply_scalar(3.0)] {
        let v = p.rotate_vector_and_normalize(&[1.0, 0.0, 0.0]);
        assert!(v[0].abs() < 1e-12 && (v[1] - 1.0).abs() < 1e-12);
    }
    let one = Quaternion::new(1.0, 0.0, 0.0, 0.0);
    assert!(close(slerp(one, q, 1.0), q));
}


/// Unit quaternion for a rotation by `angle` (radians) about the z-axis.
fn rot_z(angle: f64) -> Quaternion {
    let (s, c) = (angle / 2.0).sin_cos();
    Quaternion::new(c, 0.0, 0.0, s)
}

#[test]
fn squad_about_a_single_axis() {
    let (q_i, a_i, b_ip1, q_ip1) = (rot_z(0.0), rot_z(0.2), rot_z(0.8), rot_z(1.0));
    let squad = |tau| squad_evaluate(tau, q_i, a_i, b_ip1, q_ip1);

    // The curve starts and ends at the key rotations.
    assert!(close(squad(0.0), q_i));
    assert!(close(squad(1.0), q_ip1));

    // tau = 0.25:
    //   outer: slerp(q_i, q_ip1) -> 0.25 rad
    //   inner: slerp(a_i, b_ip1) -> 0.35 rad
    //   blend: 2 * 0.25 * 0.75 = 0.375
    //   result: 0.25 + 0.375 * (0.35 - 0.25) = 0.2875 rad
    assert!(close(squad(0.25), rot_z(0.2875)));
}

