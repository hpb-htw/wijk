use wasm_bindgen::prelude::*;
use crate::quaternion::Quaternion;


#[cfg(all(target_arch = "wasm32", target_os = "unknown"))]

#[wasm_bindgen]
pub fn rotate_vector(w: f64, x: f64, y: f64, z: f64, v: &[f64]) -> Result<Vec<f64>, JsError> {
    let v: &[f64; 3] = v.try_into().map_err(|_| JsError::new("v needs 3 elements"))?;
    Ok(Quaternion::new(w, x, y, z)
        .rotate_vector_and_normalize(v)
        .to_vec())
}
