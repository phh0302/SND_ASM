(function () {
  const form = document.getElementById('treeForm');
  if (form) {
    const fileInput = document.getElementById('image');
    const fileName = document.getElementById('imageName');
    const browseBtn = document.getElementById('browseBtn');
    const previewImg = document.getElementById('previewImg');
    const previewEmpty = document.getElementById('previewEmpty');
    const originalSrc = previewImg.getAttribute('src');

    function showPreview(src) {
      if (src) {
        previewImg.src = src;
        previewImg.classList.remove('hidden');
        previewEmpty.classList.add('hidden');
      } else {
        previewImg.removeAttribute('src');
        previewImg.classList.add('hidden');
        previewEmpty.classList.remove('hidden');
      }
    }

    function setError(name, msg) {
      const field = form.elements[name];
      const box = form.querySelector('.error[data-for="' + name + '"]');
      box.textContent = msg || '';
      field.classList.toggle('invalid', !!msg);
    }

    // Browse button opens the hidden file input
    browseBtn.addEventListener('click', () => fileInput.click());
    fileName.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;
      fileName.value = file.name;
      const reader = new FileReader();
      reader.onload = (e) => showPreview(e.target.result);
      reader.readAsDataURL(file);
    });

    // Question 6: client-side validation (server validates too)
    form.addEventListener('submit', (e) => {
      let ok = true;
      ['treename', 'description'].forEach((name) => {
        const empty = !form.elements[name].value.trim();
        const label = name === 'treename' ? 'Tree Name' : 'Description';
        setError(name, empty ? label + ' is required' : '');
        if (empty) ok = false;
      });
      if (!ok) {
        e.preventDefault();
        form.querySelector('.invalid').focus();
      }
    });

    ['treename', 'description'].forEach((name) => {
      form.elements[name].addEventListener('input', () => {
        if (form.elements[name].value.trim()) setError(name, '');
      });
    });

    // Question 5: Reset clears every field, error and the image preview
    form.addEventListener('reset', (e) => {
      e.preventDefault();
      form.elements.treename.value = '';
      form.elements.description.value = '';
      fileInput.value = '';
      fileName.value = '';
      setError('treename', '');
      setError('description', '');
      showPreview('');
      form.elements.treename.focus();
    });

    if (!originalSrc) showPreview('');
  }

  // Confirm before deleting
  document.querySelectorAll('.delete-form').forEach((f) => {
    f.addEventListener('submit', (e) => {
      if (!confirm('Delete this tree?')) e.preventDefault();
    });
  });
})();
