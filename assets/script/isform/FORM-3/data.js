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

export async function searchForm3(payload) {
    return postJson(`${process.env.APP_API}/form/is/is-form3/search`, payload);
}

export async function updateForm3(payload) {
    return postJson(`${process.env.APP_API}/form/is/is-form3/update`, payload);
}

export async function getForm2ByForm1(payload) {
    return postJson(`${process.env.APP_API}/form/is/is-form2/by-form1`, payload);
}
