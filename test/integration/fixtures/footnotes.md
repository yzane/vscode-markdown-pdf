# Footnotes

A sentence with a footnote.[^1] The same note again.[^1] A note with a word as its label.[^word]

| Item   | Note                 |
| ------ | -------------------- |
| Table  | A cell[^cell]        |

:[target](footnotes-target.md)

Text that stays as written: 10^[3] and[^none] a label without a definition.

[^1]: The first note has two paragraphs.

    The second paragraph has an emoji :smile:, math $x^2$ and an image.

    ![test](test.png)

[^word]: A note with a code block and a task.

    ```js
    const answer = 42;
    ```

    - [x] a checked task

[^cell]: A note with a diagram.

    ```plantuml
    Alice -> Bob : hello
    ```
