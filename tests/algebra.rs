mod common;

use common::close;
use wijk::Quaternion;

#[test]
fn algebra() {
    let q = Quaternion::new(1.0, 2.0, 3.0, 4.0);
    assert!(close(q.multiply(q.inverse()), Quaternion::new(1.0, 0.0, 0.0, 0.0)));
    assert!(close(q.log().exp(), q));
    assert!(close(q.sqrt().square(), q));
    assert!(q.less_equal(q) && !q.less(q));
}