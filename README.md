# V Gaardan Dhaba & Family Restaurant

Open [index.html](index.html) in a browser to preview the homepage. No build, server or package installation is required. Maps and directions need internet access.

For a local preview with Python, run `python -m http.server 8080 --bind 127.0.0.1` in the project directory and visit [the homepage](http://127.0.0.1:8080/). Press Ctrl+C in that terminal to stop the preview.

Guests can tap the heart on each dish, open **Saved dishes** and copy the list or show it to staff. The list stays in the guest's browser when local storage is available. It does not send an order.

## Publishing

Upload the HTML, CSS, JS, `assets/` and `img/` files together to the public folder on a static web host. Keep `index.html` at the root. The original links to `V Gaardan.html` and `location.html` still work.

The local deployment archive `dist/v-gaardan.zip` is excluded from Git. If you have that snapshot, you can also extract it and upload its contents.

## Updating the site

- Each dish in [menu.html](menu.html) is an `article`. Edit its name, description and image there. Keep the `veg` or `non-veg` class and the visible dietary label consistent. Search and dish counts update automatically.
- If you rename a featured dish, update its matching links and carousel image description in [index.html](index.html). The featured links search the menu by name.
- To update phone numbers, change both the displayed numbers and the `tel:` links in both pages, plus the restaurant data in the homepage head.
- Original photographs are in `img/`. Menu thumbnails are in `assets/menu/`. The [food illustrations and prompts](assets/food/README.md) are in `assets/food/`. Replace the three wide illustrations with real food photos using the same filenames and a similar 2:1 composition, with the dish on the right.
- Font licences are in `assets/fonts/`.

Before publishing, confirm menu names, dietary labels, contact details and permission to publish the original images. The source menu described “Andi chicken masala” as Andhra chicken, which is listed as Andhra Chicken Masala here. Prices and opening hours were not supplied.
