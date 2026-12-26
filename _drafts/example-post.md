---
title: Example post
tags: [notes]
summary: Three sentences at most, shown on the blog page.
# scheme: /assets/images/my-drawing.svg      # optional drawing for the blog page, shown on the left, 440 by 412
# scheme_alt: What the drawing shows
math: true
---

This file shows everything a post can contain. It is a draft, so it never appears on the site. Copy it to start a new post.

## A heading

A paragraph with *italics*, **bold** and a [link](https://mathisangerand.github.io). An empty line starts a new paragraph.

- a list
- with two items

> A quotation.

### Mathematics

Put `math: true` at the top, then write LaTeX between double dollars. Inside a sentence it looks like this: $$p(w_t \mid w_{<t})$$. On its own line:

$$ s(w_t) = -\log_2 p(w_t \mid w_{<t}) $$

### Code

```python
def surprisal(p):
    return -math.log2(p)
```

### An image

Put the file in `assets/images/`, then:

`![What the image shows](/assets/images/my-image.png)`
