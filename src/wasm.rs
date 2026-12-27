#[cfg(feature = "wasm")]
use wasm_bindgen::prelude::*;

pub use crate::quaternion::Quaternion;

#[cfg(feature = "wasm")]
#[wasm_bindgen]
impl Quaternion {
    
    #[wasm_bindgen(constructor)]
    pub fn js_new(w: f64, x: f64, y: f64, z: f64) -> Quaternion {
        Self::new(w, x, y, z)
    }

    #[wasm_bindgen(js_name = rotate_vector)]
    pub fn js_rotate_vector(&self, v: &[f64]) -> Result<Vec<f64>, JsError> {
        let v: &[f64; 3] = v.try_into().map_err(|_| JsError::new("v needs 3 elements"))?;
        Ok(self.rotate_vector_and_normalize(v).to_vec())
    }

    /// Rotates `v`, normalizing by the squared norm of the quaternion.
    #[wasm_bindgen(js_name = rotate_vector_and_normalize)]
    pub fn js_rotate_and_normalize(&self, v: &[f64]) -> Result<Vec<f64>, JsError> {
        let v: &[f64; 3] = v.try_into().map_err(|_| JsError::new("v needs 3 elements"))?;
        Ok((*self).rotate_vector_and_normalize(v).to_vec())
    }
}

