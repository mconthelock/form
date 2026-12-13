function postJson(url, payload) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url,
            type: 'POST',
            contentType: 'application/json',
            dataType: 'json',
            data: JSON.stringify(payload),
            success: (res) => resolve(res),
            error: (xhr) => reject(xhr),
        });
    });
}

export async function searchForm2(payload) {
    return postJson(`${process.env.APP_API}/form/is/is-form2/search`, payload);
}

export async function updateForm2(formData) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_API}/form/is/is-form2/update`,
            type: 'POST',
            dataType: 'json',
            data: formData,
            processData: false,
            contentType: false,
            success: (res) => resolve(res),
            error: (xhr) => reject(xhr),
        });
    });
}

export async function confirmSpecForm2(payload) {
    return postJson(
        `${process.env.APP_API}/form/is/is-form2/confirm-spec`,
        payload,
    );
}

export async function getForm3ByForm1(payload) {
    return postJson(`${process.env.APP_API}/form/is/is-form3/by-form1`, payload);
}
