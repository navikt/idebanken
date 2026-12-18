package no.nav.idebankensearchapi.search.factory

import io.kotest.assertions.json.shouldEqualJson
import io.kotest.matchers.nulls.shouldBeNull
import no.nav.idebankensearchapi.search.controller.Params
import no.nav.idebankensearchapi.utils.readJsonFile
import org.junit.jupiter.api.Test
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.string.shouldContain
import io.kotest.matchers.string.shouldNotContain
import io.kotest.matchers.nulls.shouldNotBeNull

class SearchQueryFactoryTest {
    @Test
    fun `standard søk skal bruke forventet query`() {
        val query = SearchQueryFactory.createBuilder(Params(ord = "søketerm")).build()

        query.query.toString() shouldEqualJson readJsonFile("/search-queries/standard-query.json")
        query.filter.toString() shouldEqualJson readJsonFile("/search-queries/standard-filter.json")
        query.aggregations.shouldBeNull()
        query.highlightBuilder.toString() shouldEqualJson readJsonFile("/search-queries/standard-highlight-builder.json")
    }

    @Test
    fun `frasesøk skal bruke forventet query`() {
        val query = SearchQueryFactory.createBuilder(Params(ord = "\"dette er en frase\"")).build()

        query.query.toString() shouldEqualJson readJsonFile("/search-queries/phrase-query.json")
        query.filter.toString() shouldEqualJson readJsonFile("/search-queries/standard-filter.json")
        query.aggregations.shouldBeNull()
        query.highlightBuilder.toString() shouldEqualJson readJsonFile("/search-queries/phrase-highlight-builder.json")
    }

    @Test
    fun `standard søk uten aggregeringer skal bruke forventet query`() {
        val query =
            SearchQueryFactory
                .createBuilder(
                    Params(ord = "søketerm"),
                    includeAggregations = true,
                ).build()

        query.query.toString() shouldEqualJson readJsonFile("/search-queries/standard-query.json")
        query.filter.toString() shouldEqualJson readJsonFile("/search-queries/standard-filter.json")
        query.aggregations.toString() shouldEqualJson readJsonFile("/search-queries/standard-aggregations.json")
        query.highlightBuilder.toString() shouldEqualJson readJsonFile("/search-queries/standard-highlight-builder.json")
    }

     @Test
    fun `søk med foretrukket type-tag skal ta med taggen og sortere den først`() {
        val query =
            SearchQueryFactory
                .createBuilder(Params(ord = "guide", preferredTypeTagId = "guide-tag-id"))
                .build()

        query.query.toString() shouldContain "guide-tag-id"
        query.openSearchSorts.shouldNotBeNull() shouldHaveSize 2
    }

    @Test
    fun `foretrukket type-tag skal ignoreres ved sortering på dato`() {
        val query =
            SearchQueryFactory
                .createBuilder(Params(ord = "guide", s = 1, preferredTypeTagId = "guide-tag-id"))
                .build()

        query.query.toString() shouldNotContain "guide-tag-id"
    }
}
