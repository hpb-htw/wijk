// Rust port of moble/quaternion (quaternion.h and quaternion.c)
// Origin: <https://github.com/moble/quaternion/>
// Copyright (c) 2026, HPB

#[cfg(feature = "wasm")]
use wasm_bindgen::prelude::*;


use std::f64::consts::{PI, SQRT_2};

const EPS: f64 = 1e-14;

/// A quaternion `w + xi + yj + zk`.
#[repr(C)]
#[derive(Debug, Clone, Copy, Default, PartialEq)]
#[cfg_attr(feature = "wasm", wasm_bindgen)]
pub struct Quaternion {
    pub w: f64,
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

#[cfg_attr(feature = "wasm", wasm_bindgen)]
impl Quaternion {

    pub fn create_from_spherical_coords(var_theta: f64, var_phi: f64) -> Self {
        let (st, ct) = (var_theta / 2.0).sin_cos();
        let (sp, cp) = (var_phi / 2.0).sin_cos();
        Self::new(cp * ct, -sp * st, st * cp, sp * ct)
    }

    pub fn create_from_euler_angles(alpha: f64, beta: f64, gamma: f64) -> Self {
        let (sa, ca) = (alpha / 2.0).sin_cos();
        let (sb, cb) = (beta / 2.0).sin_cos();
        let (sc, cc) = (gamma / 2.0).sin_cos();
        Self::new(
            ca * cb * cc - sa * cb * sc,
            ca * sb * sc - sa * sb * cc,
            ca * sb * cc + sa * sb * sc,
            sa * cb * cc + ca * cb * sc,
        )
    }

    // Unary bool returners
    pub fn isnan(self) -> bool {
        self.w.is_nan() || self.x.is_nan() || self.y.is_nan() || self.z.is_nan()
    }

    pub fn nonzero(self) -> bool {
        self.isnan() || !(self.w == 0.0 && self.x == 0.0 && self.y == 0.0 && self.z == 0.0)
    }

    pub fn isinf(self) -> bool {
        self.w.is_infinite() || self.x.is_infinite() || self.y.is_infinite() || self.z.is_infinite()
    }

    pub fn isfinite(self) -> bool {
        self.w.is_finite() && self.x.is_finite() && self.y.is_finite() && self.z.is_finite()
    }

    // Binary bool returners
    pub fn equal(self, q2: Self) -> bool {
        self == q2 // false if either side contains NaN
    }

    pub fn not_equal(self, q2: Self) -> bool {
        !self.equal(q2)
    }

    /// First pair of differing components, or the z components.
    fn first_difference(self, q2: Self) -> (f64, f64) {
        if self.w != q2.w {
            (self.w, q2.w)
        } else if self.x != q2.x {
            (self.x, q2.x)
        } else if self.y != q2.y {
            (self.y, q2.y)
        } else {
            (self.z, q2.z)
        }
    }

    pub fn less(self, q2: Self) -> bool {
        let (a, b) = self.first_difference(q2);
        !self.isnan() && !q2.isnan() && a < b
    }

    pub fn greater(self, q2: Self) -> bool {
        let (a, b) = self.first_difference(q2);
        !self.isnan() && !q2.isnan() && a > b
    }

    pub fn less_equal(self, q2: Self) -> bool {
        let (a, b) = self.first_difference(q2);
        !self.isnan() && !q2.isnan() && a <= b
    }

    pub fn greater_equal(self, q2: Self) -> bool {
        let (a, b) = self.first_difference(q2);
        !self.isnan() && !q2.isnan() && a >= b
    }

    // Unary float returners
    pub fn norm(self) -> f64 {
        self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z
    }

    pub fn absolute(self) -> f64 {
        self.norm().sqrt()
    }

    pub fn angle(self) -> f64 {
        2.0 * self.log().absolute()
    }

    // Unary quaternion returners
    pub fn sqrt(self) -> Self {
        let norm = self.norm();
        if norm <= f64::MIN_POSITIVE {
            return Self::default();
        }
        let absolute = norm.sqrt();
        if (absolute + self.w).abs() < EPS * absolute {
            Self::new(0.0, absolute.sqrt(), 0.0, 0.0)
        } else {
            let c = (0.5 / (absolute + self.w)).sqrt();
            Self::new((absolute + self.w) * c, self.x * c, self.y * c, self.z * c)
        }
    }

    /// For negative real quaternions the logarithm is not unique;
    /// one value is returned arbitrarily.
    pub fn log(self) -> Self {
        let b = (self.x * self.x + self.y * self.y + self.z * self.z).sqrt();
        if b <= EPS * self.w.abs() {
            if self.w < 0.0 {
                let w = if (self.w + 1.0).abs() > EPS { (-self.w).ln() } else { 0.0 };
                Self::new(w, PI, 0.0, 0.0)
            } else {
                Self::new(self.w.ln(), 0.0, 0.0, 0.0)
            }
        } else {
            let f = b.atan2(self.w) / b;
            Self::new(
                (self.w * self.w + b * b).ln() / 2.0,
                f * self.x,
                f * self.y,
                f * self.z,
            )
        }
    }

    pub fn exp(self) -> Self {
        let vnorm = (self.x * self.x + self.y * self.y + self.z * self.z).sqrt();
        let e = self.w.exp();
        if vnorm > EPS {
            let s = vnorm.sin() / vnorm;
            Self::new(e * vnorm.cos(), e * s * self.x, e * s * self.y, e * s * self.z)
        } else {
            Self::new(e, 0.0, 0.0, 0.0)
        }
    }

    pub fn normalized(self) -> Self {
        self.divide_scalar(self.absolute())
    }

    pub fn x_parity_conjugate(self) -> Self {
        Self::new(self.w, self.x, -self.y, -self.z)
    }

    pub fn x_parity_symmetric_part(self) -> Self {
        Self::new(self.w, self.x, 0.0, 0.0)
    }

    pub fn x_parity_antisymmetric_part(self) -> Self {
        Self::new(0.0, 0.0, self.y, self.z)
    }

    pub fn y_parity_conjugate(self) -> Self {
        Self::new(self.w, -self.x, self.y, -self.z)
    }

    pub fn y_parity_symmetric_part(self) -> Self {
        Self::new(self.w, 0.0, self.y, 0.0)
    }

    pub fn y_parity_antisymmetric_part(self) -> Self {
        Self::new(0.0, self.x, 0.0, self.z)
    }

    pub fn z_parity_conjugate(self) -> Self {
        Self::new(self.w, -self.x, -self.y, self.z)
    }

    pub fn z_parity_symmetric_part(self) -> Self {
        Self::new(self.w, 0.0, 0.0, self.z)
    }

    pub fn z_parity_antisymmetric_part(self) -> Self {
        Self::new(0.0, self.x, self.y, 0.0)
    }

    pub fn parity_conjugate(self) -> Self {
        self
    }

    pub fn parity_symmetric_part(self) -> Self {
        self
    }

    pub fn parity_antisymmetric_part(self) -> Self {
        Self::default()
    }

    pub fn negative(self) -> Self {
        Self::new(-self.w, -self.x, -self.y, -self.z)
    }

    pub fn conjugate(self) -> Self {
        Self::new(self.w, -self.x, -self.y, -self.z)
    }

    pub fn inverse(self) -> Self {
        self.conjugate().divide_scalar(self.norm())
    }

    // Quaternion-quaternion binary quaternion returners
    pub fn copysign(self, q2: Self) -> Self {
        Self::new(
            self.w.copysign(q2.w),
            self.x.copysign(q2.x),
            self.y.copysign(q2.y),
            self.z.copysign(q2.z),
        )
    }

    // Quaternion-vector operations
    fn _sv_plus_rxv(self, v: &[f64; 3]) -> [f64; 3] {
        [
            self.w * v[0] + self.y * v[2] - self.z * v[1],
            self.w * v[1] + self.z * v[0] - self.x * v[2],
            self.w * v[2] + self.x * v[1] - self.y * v[0],
        ]
    }

    fn _v_plus_2rxvprime_over_m(self, v: &[f64; 3], w: &[f64; 3], two_over_m: f64) -> [f64; 3] {
        [
            v[0] + two_over_m * (self.y * w[2] - self.z * w[1]),
            v[1] + two_over_m * (self.z * w[0] - self.x * w[2]),
            v[2] + two_over_m * (self.x * w[1] - self.y * w[0]),
        ]
    }
    

    // Quaternion-quaternion/quaternion-scalar binary quaternion returners
    pub fn add(self, q2: Self) -> Self {
        Self::new(self.w + q2.w, self.x + q2.x, self.y + q2.y, self.z + q2.z)
    }

    pub fn inplace_add(&mut self, q2: Self) {
        *self = self.add(q2);
    }

    pub fn scalar_add(s: f64, q: Self) -> Self {
        q.add_scalar(s)
    }

    pub fn inplace_scalar_add(s: f64, q: &mut Self) {
        q.w += s;
    }

    pub fn add_scalar(self, s: f64) -> Self {
        Self { w: s + self.w, ..self }
    }

    pub fn inplace_add_scalar(&mut self, s: f64) {
        self.w += s;
    }

    pub fn subtract(self, q2: Self) -> Self {
        Self::new(self.w - q2.w, self.x - q2.x, self.y - q2.y, self.z - q2.z)
    }

    pub fn inplace_subtract(&mut self, q2: Self) {
        *self = self.subtract(q2);
    }

    pub fn scalar_subtract(s: f64, q: Self) -> Self {
        Self::new(s - q.w, -q.x, -q.y, -q.z)
    }

    pub fn subtract_scalar(self, s: f64) -> Self {
        Self { w: self.w - s, ..self }
    }

    pub fn inplace_subtract_scalar(&mut self, s: f64) {
        self.w -= s;
    }

    pub fn multiply(self, q2: Self) -> Self {
        let q1 = self;
        Self::new(
            q1.w * q2.w - q1.x * q2.x - q1.y * q2.y - q1.z * q2.z,
            q1.w * q2.x + q1.x * q2.w + q1.y * q2.z - q1.z * q2.y,
            q1.w * q2.y - q1.x * q2.z + q1.y * q2.w + q1.z * q2.x,
            q1.w * q2.z + q1.x * q2.y - q1.y * q2.x + q1.z * q2.w,
        )
    }

    pub fn square(self) -> Self {
        self.multiply(self)
    }

    pub fn inplace_multiply(&mut self, q2: Self) {
        *self = self.multiply(q2);
    }

    pub fn scalar_multiply(s: f64, q: Self) -> Self {
        q.multiply_scalar(s)
    }

    pub fn inplace_scalar_multiply(s: f64, q: &mut Self) {
        *q = q.multiply_scalar(s);
    }

    pub fn multiply_scalar(self, s: f64) -> Self {
        Self::new(s * self.w, s * self.x, s * self.y, s * self.z)
    }

    pub fn inplace_multiply_scalar(&mut self, s: f64) {
        *self = self.multiply_scalar(s);
    }

    pub fn divide(self, q2: Self) -> Self {
        let q1 = self;
        let n = q2.norm();
        Self::new(
            (q1.w * q2.w + q1.x * q2.x + q1.y * q2.y + q1.z * q2.z) / n,
            (-q1.w * q2.x + q1.x * q2.w - q1.y * q2.z + q1.z * q2.y) / n,
            (-q1.w * q2.y + q1.x * q2.z + q1.y * q2.w - q1.z * q2.x) / n,
            (-q1.w * q2.z - q1.x * q2.y + q1.y * q2.x + q1.z * q2.w) / n,
        )
    }

    pub fn inplace_divide(&mut self, q2: Self) {
        *self = self.divide(q2);
    }

    pub fn scalar_divide(s: f64, q: Self) -> Self {
        let n = q.norm();
        Self::new(s * q.w / n, -s * q.x / n, -s * q.y / n, -s * q.z / n)
    }

    pub fn divide_scalar(self, s: f64) -> Self {
        Self::new(self.w / s, self.x / s, self.y / s, self.z / s)
    }

    pub fn inplace_divide_scalar(&mut self, s: f64) {
        *self = self.divide_scalar(s);
    }

    /// One of several possible definitions, due to non-commutativity.
    pub fn power(self, p: Self) -> Self {
        if !self.nonzero() {
            return if p.nonzero() { Self::default() } else { Self::new(1.0, 0.0, 0.0, 0.0) };
        }
        self.log().multiply(p).exp()
    }

    pub fn inplace_power(&mut self, q2: Self) {
        *self = self.power(q2);
    }

    pub fn scalar_power(s: f64, q: Self) -> Self {
        if s == 0.0 {
            if q.nonzero() { Self::default() } else { Self::new(1.0, 0.0, 0.0, 0.0) }
        } else if s < 0.0 {
            // No unique logarithm; one is chosen arbitrarily.
            q.multiply(Self::new((-s).ln(), PI, 0.0, 0.0)).exp()
        } else {
            q.multiply_scalar(s.ln()).exp()
        }
    }

    pub fn inplace_scalar_power(s: f64, q: &mut Self) {
        *q = Self::scalar_power(s, *q);
    }

    pub fn power_scalar(self, s: f64) -> Self {
        if !self.nonzero() {
            return if s == 0.0 { Self::new(1.0, 0.0, 0.0, 0.0) } else { Self::default() };
        }
        self.log().multiply_scalar(s).exp()
    }

    pub fn inplace_power_scalar(&mut self, s: f64) {
        *self = self.power_scalar(s);
    }

    // Associated functions
    pub fn rotor_intrinsic_distance(self, q2: Self) -> f64 {
        2.0 * self.divide(q2).log().absolute()
    }

    pub fn rotor_chordal_distance(self, q2: Self) -> f64 {
        self.subtract(q2).absolute()
    }

    /// `q2` or `-q2`, whichever represents the same rotation closer to `self`.
    fn nearest(self, q2: Self) -> Self {
        if self.rotor_chordal_distance(q2) <= SQRT_2 { q2 } else { q2.negative() }
    }

    pub fn rotation_intrinsic_distance(self, q2: Self) -> f64 {
        self.rotor_intrinsic_distance(self.nearest(q2))
    }

    pub fn rotation_chordal_distance(self, q2: Self) -> f64 {
        self.rotor_chordal_distance(self.nearest(q2))
    }    
}

// Rust only
impl Quaternion {
    
    pub const fn new(w: f64, x: f64, y: f64, z: f64) -> Self {
        Self { w, x, y, z }
    }
    /// Rotates `v`. Assumes a unit quaternion (no normalization).
    pub fn rotate_vector(self, v: &[f64; 3]) -> [f64; 3] {
        let w = self._sv_plus_rxv(v);
        self._v_plus_2rxvprime_over_m(v, &w, 2.0)
    }

    /// Rotates `v`, normalizing by the squared norm of the quaternion.    
    pub fn rotate_vector_and_normalize(self, v: &[f64; 3]) -> [f64; 3] {
        let w = self._sv_plus_rxv(v);
        self._v_plus_2rxvprime_over_m(v, &w, 2.0 / self.norm())
    }   
}


/// Spherical linear interpolation (*slerp*) from `q1` to `q2`.
///
/// Moves at constant angular velocity along the shorter arc:
///
/// ```text
/// slerp(tau) = (q2 · q1⁻¹)^tau · q1
/// ```
///
/// Because `q2` and `-q2` describe the same rotation, `-q2` is used
/// if it is closer to `q1`.
///
/// # Arguments
///
/// * `q1` - Rotation at `tau = 0`.
/// * `q2` - Rotation at `tau = 1`.
/// * `tau` - Interpolation parameter. Values outside `[0, 1]`
///   are not clamped and extrapolate along the same arc.
///
/// Both quaternions should have unit norm; this is not checked.
///
/// # Returns
///
/// The interpolated rotation. At `tau = 1` it may be `-q2`.
///
/// # Examples
///
/// ```
/// use wijk::{slerp, Quaternion};
/// use std::f64::consts::{FRAC_PI_4, FRAC_PI_8};
///
/// let start = Quaternion::new(1.0, 0.0, 0.0, 0.0);
/// // 90° about z
/// let end = Quaternion::new(FRAC_PI_4.cos(), 0.0, 0.0, FRAC_PI_4.sin());
///
/// // Halfway is 45° about z.
/// let mid = slerp(start, end, 0.5);
/// let expected = Quaternion::new(FRAC_PI_8.cos(), 0.0, 0.0, FRAC_PI_8.sin());
/// assert!(mid.rotor_chordal_distance(expected) < 1e-12);
/// ```
pub fn slerp(q1: Quaternion, q2: Quaternion, tau: f64) -> Quaternion {
    q1.nearest(q2).divide(q1).power_scalar(tau).multiply(q1)
}


/// Spherical quadrangle interpolation (*squad*) between `q_i` and `q_ip1`.
///
/// Evaluates one segment of a smooth rotation spline:
///
/// ```text
/// squad(tau) = slerp(slerp(q_i, q_ip1, tau),
///                  slerp(a_i, b_ip1, tau),
///                  2tau(1 − tau))
/// ```
///
/// # Arguments
///
/// * `tau_i` - Position within the segment, usually in `[0, 1]`.
///   Values outside this range are not clamped.
/// * `q_i` - Key rotation at the start of the segment.
/// * `a_i` - Control point belonging to the start.
/// * `b_ip1` - Control point belonging to the end.
/// * `q_ip1` - Key rotation at the end of the segment.
///
/// All quaternions should have unit norm; this is not checked.
///
/// # Returns
///
/// The interpolated rotation. It equals `q_i` at `tau_i = 0` and
/// represents the same rotation as `q_ip1` at `tau_i = 1`
/// (possibly as `-q_ip1`).
///
/// # Control points
///
/// For a smooth transition between evenly spaced segments, the usual
/// choice (Shoemake) is `a_i = s_i` and `b_ip1 = s_(i+1)` with
///
/// ```text
/// s_i = q_i · exp(−(log(q_i⁻¹ q_(i+1)) + log(q_i⁻¹ q_(i−1))) / 4)
/// ```
///
/// where neighbouring keys lie in the same hemisphere (dot product ≥ 0).
///
/// # Examples
///
/// ```
/// use wijk::{squad_evaluate, Quaternion};
///
/// let q0 = Quaternion::new(1.0, 0.0, 0.0, 0.0);
/// let q1 = Quaternion::new(0.0, 0.0, 0.0, 1.0); // 180° about z
///
/// // Control points equal to the keys give a plain slerp at the midpoint.
/// let mid = squad_evaluate(0.5, q0, q0, q1, q1);
/// let h = std::f64::consts::FRAC_1_SQRT_2;
/// assert!(mid.rotor_chordal_distance(Quaternion::new(h, 0.0, 0.0, h)) < 1e-12);
/// ```
/// 
pub fn squad_evaluate(
    tau_i: f64,
    q_i: Quaternion,
    a_i: Quaternion,
    b_ip1: Quaternion,
    q_ip1: Quaternion,
) -> Quaternion {
    slerp(
        slerp(q_i, q_ip1, tau_i),
        slerp(a_i, b_ip1, tau_i),
        2.0 * tau_i * (1.0 - tau_i),
    )
}

