// ============================================================
// admin.js — Add new car form logic
// Requires auth.js to be loaded first
// ============================================================

const submitBtn = document.getElementById('submit-btn');
const statusEl  = document.getElementById('status');

function showStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.className   = `status ${isError ? 'error' : 'success'}`;
  if (!isError) {
    setTimeout(() => {
      statusEl.textContent = '';
      statusEl.className   = 'status';
    }, 4000);
  }
}

// Redirect to login if not authenticated
async function guardAdmin() {
  const user = await renderAuthNav();
  if (!user) {
    window.location.href = '/login';
  }
}

guardAdmin();

if (submitBtn) {
  submitBtn.addEventListener('click', async () => {
    const payloadVal = document.getElementById('payload').value;

    const carData = {
      make:         document.getElementById('make').value.trim(),
      model:        document.getElementById('model').value.trim(),
      year:         Number(document.getElementById('year').value),
      price:        Number(document.getElementById('price').value),
      mileage:      Number(document.getElementById('mileage').value) || 0,
      category:     document.getElementById('category').value,
      fuelType:     document.getElementById('fuelType').value,
      transmission: document.getElementById('transmission').value,
      description:  document.getElementById('description').value.trim(),
      ...(payloadVal ? { payload: Number(payloadVal) } : {}),
    };

    // Basic client-side validation
    if (!carData.make || !carData.model || !carData.year || !carData.price) {
      showStatus('❌ Make, model, year and price are required.', true);
      return;
    }

    try {
      submitBtn.disabled    = true;
      submitBtn.textContent = 'Saving...';

      const res  = await fetch('/api/cars', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(carData),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.details || data.error || 'Unknown error');

      showStatus(`✅ Added: ${data.make} ${data.model} (${data.year})`);

      // Clear the form
      ['make','model','year','price','mileage','payload','description']
        .forEach(id => { document.getElementById(id).value = ''; });

    } catch (err) {
      showStatus(`❌ ${err.message}`, true);
    } finally {
      submitBtn.disabled    = false;
      submitBtn.textContent = '+ Add Listing';
    }
  });
}
