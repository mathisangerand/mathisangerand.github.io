---
title: Learning Colour Without Seeing It
description: What can a language model learn about colour from text alone? A commentary on Marjieh et al. (2024), and the question behind ColourBench.
tags: [colour perception, colour naming, large language models, similarity judgments, representational geometry]
summary: >-
  A language model trained only on text can learn about colour without ever seeing it.
  Starting from Marjieh et al. (2024), this post asks what the similarity judgments of language models tell us about language, and about the models themselves.
  It introduces the question behind ColourBench, my project on how language models represent colour, which a later post will present in full.
scheme: /assets/images/colour/scheme.svg
scheme_alt: Four drawings in a loop. People see a wheel of colours and write sentences with colour words. A model reads them, then rates how similar colours are, which gives a map of eight colour words with a question mark in the middle. A dashed arrow between this map and the wheel asks whether they are the same.
image: /assets/images/colour/share.png
pdf: /assets/pdf/learning-colour-without-seeing-it.pdf
math: true
---

Colour fills almost every moment of waking life, and few elements of experience seem more basic. A language model trained only on text has never seen any, yet it has read about colour countless times. **How much of something so basic to human experience can such a model represent?**

## Colour, from perception to language

Sight is the sense people tend to value most (<a href="#ref-enoch-2019">Enoch et al., 2019</a>), and colour is one of its basic dimensions. It is computed early in the visual system, by comparing the responses of three types of cone to light (Fig.&nbsp;1a). The result is remarkably fine-grained: people can tell apart an estimated 2.3 million colours in natural scenes (<a href="#ref-linhares-2008">Linhares et al., 2008</a>). Their sensitivity varies across colour space, which is why approximately uniform spaces such as CIELAB (<a href="#ref-robertson-1977">Robertson, 1977</a>) and colour-difference formulas such as CIEDE2000 (<a href="#ref-luo-2001">Luo et al., 2001</a>) were developed. Both are still widely used, and newer spaces such as CAM16-UCS (<a href="#ref-li-2017">Li et al., 2017</a>) aim to follow human judgments more closely, but none reproduces them exactly.

Basic colour vocabulary keeps very little of this detail (Fig.&nbsp;1b). In a sample of 119 languages, 20 were classified as having only three or four basic colour categories, and 11 as having more than ten (<a href="#ref-kay-2013">Kay &amp; Maffi, 2013</a>).

What language does keep, however, is organised: across languages, these categories tend to group similar colours together, often in ways close to optimal divisions of perceptual colour space (<a href="#ref-regier-2007">Regier et al., 2007</a>), even if this match seems weaker for larger colour vocabularies (<a href="#ref-jraissati-2017">Jraissati &amp; Douven, 2017</a>). Language and perception therefore partly correspond, whatever the direction of influence.

Part of this correspondence is also found in people with almost no experience of seeing. When 16 participants diagnosed as totally blind by 6 months of age judged the similarity of nine colour names, their answers formed an approximate colour wheel, although a less regular one than that of sighted participants (Fig.&nbsp;1c; <a href="#ref-marmor-1978">Marmor, 1978</a>).

<figure class="figure">
<div tabindex="0" role="group" aria-label="Figure 1"><img src="{{ '/assets/images/colour/figure-1.svg' | relative_url }}" width="762" height="786" alt="Top: sensitivity of three cone types, a continuous colour field, and an enlarged region of it with 21 shades of blue. Middle: the same colours divided by the words of Wobé, Cofán and English. Bottom: nine colour names arranged in a rough circle by sighted participants and by participants who became blind by 6 months of age"></div>
<figcaption><b>Figure 1. Colour, from perception to language.</b> <b>a</b>, Sensitivity of the three types of cone (<a href="#ref-stockman-2000">Stockman &amp; Sharpe, 2000</a>), an illustration of the colours people can tell apart, drawn in CIELAB, and an enlarged region of it. In English, “blue” is the most common name for each of the enlarged shades (<a href="#ref-heer-2012">Heer &amp; Stone, 2012</a>). <b>b</b>, Most common word for 330 colours in three languages, arranged as in a, with greys on the left. Each area is filled with a typical colour of its word. Data: World Color Survey archives for Wobé (Côte d’Ivoire) and Cofán (Ecuador) (<a href="#ref-cook-nd">Cook et al., n.d.</a>), and an online survey for English, restricted to the 11 basic words (<a href="#ref-heer-2012">Heer &amp; Stone, 2012</a>). <b>c</b>, Positions of nine colour names in the two-dimensional solutions, redrawn from <a href="#ref-marmor-1978">Marmor (1978, Fig.&nbsp;1)</a>. Early blind participants were diagnosed as totally blind by 6 months of age. The closer two names are, the more similar they were judged. Fit is the share of variance explained by the solution. The ranking on the left is an example.</figcaption>
</figure>

## Learning colour from text alone

This partial correspondence raises the question of **what a system can learn about colour from language alone, and how it represents and uses that knowledge**. Large language models (LLMs) offer a new way to study this question: those trained only on text have learned about colour from what people have written, without ever seeing it.

<a href="#ref-marjieh-2024">Marjieh et al. (2024)</a> examined this across six sensory modalities. They asked GPT-3, GPT-3.5 and GPT-4 to rate the similarity of pairs of stimuli described in text, such as the hex codes of two colours (Fig.&nbsp;2a), and compared these ratings with human judgments. The two were significantly correlated in all six modalities, but to very different degrees. All three models exceeded .60 for colour, and the highest value was obtained by GPT-4 (a model trained not only with text but also with images; Fig.&nbsp;2b).

<figure class="figure">
<div tabindex="0" role="group" aria-label="Figure 2"><img src="{{ '/assets/images/colour/figure-2.svg' | relative_url }}" width="762" height="376" alt="Left: a prompt with three colour pairs rated by people and one new pair for the model. Right: similarity rated by GPT-4 against similarity rated by people for 91 pairs of colours, with a correlation of .84. Most points lie above the line of equal ratings"></div>
<figcaption><b>Figure 2. The task of Marjieh et al. and its result for colour.</b> <b>a</b>, The colour prompt, simplified, with its three examples (<a href="#ref-marjieh-2024">Marjieh et al., 2024</a>, Supplementary Information). <b>b</b>, Similarity of the 91 pairs formed by 14 colours, as rated by GPT-4 (mean of ten answers) and by 31 people (<a href="#ref-ekman-1954">Ekman, 1954</a>). Drawn from the public data of <a href="#ref-marjieh-2024">Marjieh et al. (2024)</a>. The three examples shown in a are among these pairs. Without them, the correlation is still .84.</figcaption>
</figure>

## From human perception to a model’s answers

<a href="#ref-marjieh-2024">Marjieh et al. (2024)</a> conclude that LLMs provide “a lower bound on the amount of information about perceptual experience” that can be extracted from language. Their justification compares models with people: written text is only part of human linguistic experience, and people also learn in other ways, including through their senses. This leaves open how much information is lost between the training text and the model’s answers.

Three steps connect human perception to these answers (Fig.&nbsp;3a). The first is content: people write about what they perceive, so the training text *L* carries information about human perception *P*. The second is learning: pre-training on this text produces a model *M* that captures part of this information. The third is elicitation: fine-tuning and prompting turn what the model has learned into answers *S*. Fine-tuning belongs to this third step because it mostly changes how a model responds. Base and fine-tuned models select the same word in most positions, and their differences are mainly stylistic (<a href="#ref-lin-2024">Lin et al., 2024</a>). Much of the benefit of fine-tuning can even be recovered without further training: in one model, fixing the first two tokens of the base model’s response raised its accuracy on a maths benchmark from 42% to 78%, compared with 75% after reinforcement learning (<a href="#ref-wang-2026">Wang et al., 2026</a>).

Therefore the answers are informative about the training text under one condition: each step must receive information about perception only through the previous one. The data processing inequality then applies (<a href="#ref-cover-2006">Cover &amp; Thomas, 2006</a>):

$$ I(P;S) \le I(P;M) \le I(P;L) $$

where *I* denotes mutual information. Information about perception can be lost at each step but not gained, so the information in the answers is a lower bound on the information in the text.

<figure class="figure">
<div tabindex="0" role="group" aria-label="Figure 3"><img src="{{ '/assets/images/colour/figure-3.svg' | relative_url }}" width="762" height="614" alt="Top: perception, training text, model and answers linked by three numbered steps, content, learning and elicitation, with information shrinking at each one. Bottom left: three places where information can be lost. Bottom right: images and example ratings adding information from outside language"></div>
<figcaption><b>Figure 3. What happens to information between perception and answers.</b> <b>a</b>, Three steps, each of which can lose information. <b>b</b>, Three different losses that produce the same low score. <b>c</b>, Two other sources that can raise the score above what language contains. The widths are illustrative.</figcaption>
</figure>

## What a score reveals about language

How much the bound says about language depends on whether the score is low or high.

A low score leaves the bound valid but makes it uninformative, because information may have been lost at any step (Fig.&nbsp;3b). The results for taste and timbre could mean that language says little about these modalities, that the models learned little of what it says, or that the prompts failed to bring it out. They could also reflect noise in the human data, since the paper reports the reliability of human ratings only for pitch and consonants.

A high score is more informative, but only if all the information about perception comes from language (Fig.&nbsp;3c). At least two other sources are present. The first is images: GPT-4 was also trained on them, although the authors argue that they mattered little, since its improvement on colour was similar to that on pitch, taste and consonants. The second is the prompt itself: each similarity prompt given to the three models contains three example pairs with their human ratings. For colour, two shades of orange are rated 0.76, and red and light blue 0.02 (Fig.&nbsp;2a; <a href="#ref-marjieh-2024">Marjieh et al., 2024</a>). Such examples show how to use the scale, but they also convey information about human perception directly. If either source raises the score, the bound may no longer hold for language alone.

## From measuring language to studying the model

The lower-bound argument uses the model as an instrument for measuring language. However, the result also depends on what the model has learned and on how it is questioned. These factors complicate any conclusion about language, but they become the object of study once the question is turned towards the model itself.

The question is then **what representation of colour language models build through language, and how it is organised**. The companion project ColourBench investigates this question by observing how models answer questions about colour. Language plays two roles here: it is the source from which the model learned about colour, and the medium through which it is questioned.

## A first look at ColourBench

This last section introduces the aim and the main steps of ColourBench. A separate post will present the project in full, with its method, its results and their analysis.

The starting point is the similarity task of <a href="#ref-marjieh-2024">Marjieh et al. (2024)</a>. A model reads two colours as codes or names and rates how different they are. Its ratings of all pairs form a colour map, in which similar colours lie close together (Fig.&nbsp;4a). The same approach has long been used to study how people organise colours (<a href="#ref-shepard-1980">Shepard, 1980</a>), and more recently to compare people with language models (<a href="#ref-kawakita-2024">Kawakita et al., 2024</a>). ColourBench applies it to models that only read text, with a prompt that contains no human ratings, so that neither of the two sources discussed above can shape the map.

Such a map raises three questions:

**Is it stable?** The map should stay the same when the question is reworded or its rating scale is reversed (Fig.&nbsp;4b). If it does not, the model has no single colour map to describe.

**Which geometry does it follow?** The map is compared with three kinds of geometry (Fig.&nbsp;4c): the code, such as the distance between RGB values; a formula for colour differences, such as CIEDE2000; and colour words, which bring together the colours that people name alike.

**How close is it to people?** The map is compared with the one formed by people’s ratings of the same colours (<a href="#ref-kawakita-2025">Kawakita et al., 2025</a>; Fig.&nbsp;4d). A calculator that only uses RGB values serves as a baseline: a model must do better than this to show more than arithmetic on the codes. A model could also have a stable map that differs from the human one, which would be a finding in itself.

A final score from 0 to 100 sums up how well a model agrees with people on colour. It has two parts: how close the map is to the human one, and how well the model matches codes with words such as “brown” (Fig.&nbsp;4e). If the map is unstable, the first part counts as 0. A low score can therefore have different causes, and it does not mean that a model has no organised map of its own.

<figure class="figure framed">
<div tabindex="0" role="group" aria-label="Figure 4"><img src="{{ '/assets/images/colour/figure-4.svg' | relative_url }}" width="840" height="931" alt="A pastel rainbow frame under the ColourBench logo. a, A question about two colours, written as hex codes, RGB values or names, gives a table of ratings, then a colour map. b, Colours that keep their place across three wordings, and colours that do not. c, A square grid for the code, a smooth colour wheel for a colour formula, and a disc of flat areas for colour words. d, The dots of a model inside the matching circles of people, or inside the wrong ones. e, Example scores. Closeness to people, where an unstable map counts as 0, gives 38 points out of 50. Colour words, a test with three tasks, gives 24 out of 50. The task shown asks which word fits the code #8b4513, and the right answer is brown. Together they make a final score of 62 out of 100"></div>
<figcaption><b>Figure 4. How ColourBench works.</b> <b>a</b>, The model reads two colours as codes or names and rates how different they look. The ratings of all pairs, without each colour’s average, form its colour map, drawn here in two dimensions. <b>b</b>, The map is stable if different wordings of the question give the same map. Each colour has one dot per wording. <b>c</b>, The map is compared with three kinds of geometry: the code, colour formulas and colour words. <b>d</b>, The map is compared with the ratings of 426 people (<a href="#ref-kawakita-2025">Kawakita et al., 2025</a>) and with a calculator that only uses RGB values. Large circles show where people place the colours, and dots where the model does. <b>e</b>, The final score combines the closeness to people with a separate test of colour words, in which the model matches codes with words such as “brown”. The question is simplified, and the ratings and maps shown are invented. The scores in e are an invented example.</figcaption>
</figure>

**AI disclosure:** Claude Opus 5.6 (Anthropic) was used to make the figures, and to help with the final writing of the text. The author manually checked all the data used in the plots and recomputed the values re-used from papers.

## References

<div class="refs" markdown="1">
Cook, R., Kay, P., & Regier, T. (n.d.). *WCS data archives*. World Color Survey. <a href="https://linguistics.berkeley.edu/wcs/data.html">https://linguistics.berkeley.edu/<wbr>wcs/<wbr>data.html</a>
{: #ref-cook-nd}

Cover, T. M., & Thomas, J. A. (2006). *Elements of information theory* (2nd ed.). Wiley-Interscience. <a href="https://doi.org/10.1002/047174882X">https://doi.org/<wbr>10.1002/<wbr>047174882X</a>
{: #ref-cover-2006}

Ekman, G. (1954). Dimensions of color vision. *The Journal of Psychology*, *38*(2), 467–474. <a href="https://doi.org/10.1080/00223980.1954.9712953">https://doi.org/<wbr>10.1080/<wbr>00223980.1954.9712953</a>
{: #ref-ekman-1954}

Enoch, J., McDonald, L., Jones, L., Jones, P. R., & Crabb, D. P. (2019). Evaluating whether sight is the most valued sense. *JAMA Ophthalmology*, *137*(11), 1317–1320. <a href="https://doi.org/10.1001/jamaophthalmol.2019.3537">https://doi.org/<wbr>10.1001/<wbr>jamaophthalmol.2019.3537</a>
{: #ref-enoch-2019}

Heer, J., & Stone, M. (2012). Color naming models for color selection, image editing and palette design. In *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems* (pp. 1007–1016). Association for Computing Machinery. <a href="https://doi.org/10.1145/2207676.2208547">https://doi.org/<wbr>10.1145/<wbr>2207676.2208547</a>
{: #ref-heer-2012}

Jraissati, Y., & Douven, I. (2017). Does optimal partitioning of color space account for universal color categorization? *PLOS ONE*, *12*(6), Article e0178083. <a href="https://doi.org/10.1371/journal.pone.0178083">https://doi.org/<wbr>10.1371/<wbr>journal.pone.0178083</a>
{: #ref-jraissati-2017}

Kawakita, G., Zeleznikow-Johnston, A., Takeda, K., Tsuchiya, N., & Oizumi, M. (2025). Is my “red” your “red”?: Evaluating structural correspondences between color similarity judgments using unsupervised alignment. *iScience*, *28*(3), Article 112029. <a href="https://doi.org/10.1016/j.isci.2025.112029">https://doi.org/<wbr>10.1016/<wbr>j.isci.2025.112029</a>
{: #ref-kawakita-2025}

Kawakita, G., Zeleznikow-Johnston, A., Tsuchiya, N., & Oizumi, M. (2024). Gromov–Wasserstein unsupervised alignment reveals structural correspondences between the color similarity structures of humans and large language models. *Scientific Reports*, *14*(1), Article 15917. <a href="https://doi.org/10.1038/s41598-024-65604-1">https://doi.org/<wbr>10.1038/<wbr>s41598-024-65604-1</a>
{: #ref-kawakita-2024}

Kay, P., & Maffi, L. (2013). Number of basic colour categories. In M. S. Dryer & M. Haspelmath (Eds.), *The World Atlas of Language Structures Online* (Version 2020.6). <a href="https://wals.info/chapter/133">https://wals.info/<wbr>chapter/<wbr>133</a>
{: #ref-kay-2013}

Li, C., Li, Z., Wang, Z., Xu, Y., Luo, M. R., Cui, G., Melgosa, M., Brill, M. H., & Pointer, M. (2017). Comprehensive color solutions: CAM16, CAT16, and CAM16-UCS. *Color Research & Application*, *42*(6), 703–718. <a href="https://doi.org/10.1002/col.22131">https://doi.org/<wbr>10.1002/<wbr>col.22131</a>
{: #ref-li-2017}

Lin, B. Y., Ravichander, A., Lu, X., Dziri, N., Sclar, M., Chandu, K., Bhagavatula, C., & Choi, Y. (2024). The unlocking spell on base LLMs: Rethinking alignment via in-context learning. In *The Twelfth International Conference on Learning Representations (ICLR 2024)*. <a href="https://openreview.net/forum?id=wxJ0eXwwda">https://openreview.net/<wbr>forum?id=wxJ0eXwwda</a>
{: #ref-lin-2024}

Linhares, J. M. M., Pinto, P. D., & Nascimento, S. M. C. (2008). The number of discernible colors in natural scenes. *Journal of the Optical Society of America A*, *25*(12), 2918–2924. <a href="https://doi.org/10.1364/JOSAA.25.002918">https://doi.org/<wbr>10.1364/<wbr>JOSAA.25.002918</a>
{: #ref-linhares-2008}

Luo, M. R., Cui, G., & Rigg, B. (2001). The development of the CIE 2000 colour-difference formula: CIEDE2000. *Color Research & Application*, *26*(5), 340–350. <a href="https://doi.org/10.1002/col.1049">https://doi.org/<wbr>10.1002/<wbr>col.1049</a>
{: #ref-luo-2001}

Marjieh, R., Sucholutsky, I., van Rijn, P., Jacoby, N., & Griffiths, T. L. (2024). Large language models predict human sensory judgments across six modalities. *Scientific Reports*, *14*(1), Article 21445. <a href="https://doi.org/10.1038/s41598-024-72071-1">https://doi.org/<wbr>10.1038/<wbr>s41598-024-72071-1</a>
{: #ref-marjieh-2024}

Marmor, G. S. (1978). Age at onset of blindness and the development of the semantics of color names. *Journal of Experimental Child Psychology*, *25*(2), 267–278. <a href="https://doi.org/10.1016/0022-0965(78)90082-6">https://doi.org/<wbr>10.1016/<wbr>0022-0965(78)90082-6</a>
{: #ref-marmor-1978}

Regier, T., Kay, P., & Khetarpal, N. (2007). Color naming reflects optimal partitions of color space. *Proceedings of the National Academy of Sciences*, *104*(4), 1436–1441. <a href="https://doi.org/10.1073/pnas.0610341104">https://doi.org/<wbr>10.1073/<wbr>pnas.0610341104</a>
{: #ref-regier-2007}

Robertson, A. R. (1977). The CIE 1976 color-difference formulae. *Color Research & Application*, *2*(1), 7–11. <a href="https://doi.org/10.1002/j.1520-6378.1977.tb00104.x">https://doi.org/<wbr>10.1002/<wbr>j.1520-6378.1977.tb00104.x</a>
{: #ref-robertson-1977}

Shepard, R. N. (1980). Multidimensional scaling, tree-fitting, and clustering. *Science*, *210*(4468), 390–398. <a href="https://doi.org/10.1126/science.210.4468.390">https://doi.org/<wbr>10.1126/<wbr>science.210.4468.390</a>
{: #ref-shepard-1980}

Stockman, A., & Sharpe, L. T. (2000). The spectral sensitivities of the middle- and long-wavelength-sensitive cones derived from measurements in observers of known genotype. *Vision Research*, *40*(13), 1711–1737. <a href="https://doi.org/10.1016/S0042-6989(00)00021-3">https://doi.org/<wbr>10.1016/<wbr>S0042-6989(00)00021-3</a>
{: #ref-stockman-2000}

Wang, S. L., Dravid, A., Shao, R., Farhat, K., Min, S., & Efros, A. A. (2026). *Base models can reason by taking a cue from training data* (arXiv:2610.06851; Version 2). arXiv. <a href="https://doi.org/10.48550/arXiv.2610.06851">https://doi.org/<wbr>10.48550/<wbr>arXiv.2610.06851</a>
{: #ref-wang-2026}

</div>
