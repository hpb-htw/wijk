mod common;

use common::close;
use wijk::{slerp, Quaternion};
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
