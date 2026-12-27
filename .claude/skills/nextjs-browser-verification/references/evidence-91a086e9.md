FALHA locator.fill: Error: strict mode violation: getByLabel('Cidade') resolved to 2 elements:
    1) <input id="_r_3_" maxlength="80" class="campo-texto" aria-invalid="true" name="perfil.cidade" autocomplete="address-level2" aria-describedby="_r_3_-erro"/> aka getByRole('textbox', { name: 'Cidade' })
    2) <input name="aceite" type="checkbox" aria-invalid="true"/> aka getByRole('checkbox', { name: 'Tenho 18 anos ou mais e li o' })

A falha é do meu script: "priva**cidade**" também casa com o rótulo "Cidade". Corrijo o seletor.