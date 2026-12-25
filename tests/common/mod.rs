use wijk::Quaternion;

pub fn close(a: Quaternion, b: Quaternion) -> bool {
    a.rotor_chordal_distance(b) < 1e-12
}

