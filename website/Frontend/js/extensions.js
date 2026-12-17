
window.updateItemNote = function (index, note) {
    if (state.cart[index]) {
        state.cart[index].note = note;
        LS.save("fastbag.cart", state.cart);
    }
};
